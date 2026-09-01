import io
import base64
from typing import Tuple, Dict, Any, Optional
from PIL import Image
import numpy as np

MAGIC_HEADER = 0x48594252  # 'HYBR' in ASCII (32-bit uint)
HEADER_BIT_LEN = 64        # 32 bits magic + 32 bits payload length

def calculate_capacity(img: Image.Image) -> Dict[str, Any]:
    """Calculates total bit capacity and byte capacity of an RGB cover image."""
    img_rgb = img.convert('RGB')
    w, h = img_rgb.size
    total_bits = w * h * 3
    usable_bits = max(0, total_bits - HEADER_BIT_LEN)
    usable_bytes = usable_bits // 8
    
    return {
        "width": w,
        "height": h,
        "total_pixels": w * h,
        "total_channels": w * h * 3,
        "header_bits": HEADER_BIT_LEN,
        "max_capacity_bits": total_bits,
        "usable_capacity_bits": usable_bits,
        "usable_capacity_bytes": usable_bytes
    }

def embed_lsb(image_input: Image.Image, payload_bits: str) -> Tuple[Image.Image, Dict[str, Any]]:
    """Embeds payload bitstream with magic header and length prefix into image RGB LSBs."""
    img = image_input.convert('RGB')
    w, h = img.size
    capacity_info = calculate_capacity(img)
    
    payload_len = len(payload_bits)
    total_needed_bits = HEADER_BIT_LEN + payload_len
    
    if total_needed_bits > capacity_info["max_capacity_bits"]:
        raise ValueError(
            f"Payload requires {total_needed_bits} bits ({payload_len} data + 64 header), "
            f"but image capacity is only {capacity_info['max_capacity_bits']} bits."
        )
    
    # Construct 64-bit header
    magic_bits = f"{MAGIC_HEADER:032b}"
    length_bits = f"{payload_len:032b}"
    full_bitstream = magic_bits + length_bits + payload_bits
    
    img_array = np.array(img, dtype=np.uint8)
    flat_pixels = img_array.reshape(-1)
    
    # Modify LSBs using 0xFE mask (254) to avoid negative overflow in uint8
    bits_array = np.array([int(b) for b in full_bitstream], dtype=np.uint8)
    n_bits = len(bits_array)
    flat_pixels[:n_bits] = (flat_pixels[:n_bits] & np.uint8(0xFE)) | bits_array
    
    stego_array = flat_pixels.reshape((h, w, 3))
    stego_image = Image.fromarray(stego_array, 'RGB')
    
    stats = {
        "width": w,
        "height": h,
        "payload_bits": payload_len,
        "header_bits": HEADER_BIT_LEN,
        "total_embedded_bits": len(full_bitstream),
        "capacity_bits": capacity_info["max_capacity_bits"],
        "utilization_percent": round((len(full_bitstream) / capacity_info["max_capacity_bits"]) * 100, 4),
        "magic_hex": f"0x{MAGIC_HEADER:08X}"
    }
    return stego_image, stats

def extract_lsb(image_input: Image.Image) -> Dict[str, Any]:
    """Extracts and verifies payload from stego image RGB LSBs."""
    img = image_input.convert('RGB')
    w, h = img.size
    
    img_array = np.array(img, dtype=np.uint8)
    flat_pixels = img_array.reshape(-1)
    
    total_bits = len(flat_pixels)
    if total_bits < HEADER_BIT_LEN:
        return {
            "is_valid_stego": False,
            "error": "Image is too small to contain a steganographic header.",
            "payload_bits": "",
            "payload_bytes": []
        }
    
    # Extract LSBs
    extracted_bits = (flat_pixels & 1).tolist()
    
    # Read Magic Header (first 32 bits)
    magic_str = "".join(str(b) for b in extracted_bits[:32])
    extracted_magic = int(magic_str, 2)
    
    if extracted_magic != MAGIC_HEADER:
        return {
            "is_valid_stego": False,
            "error": f"Invalid or missing Stego Magic Header. Expected 0x{MAGIC_HEADER:08X} ('HYBR'), found 0x{extracted_magic:08X}.",
            "extracted_magic": f"0x{extracted_magic:08X}",
            "payload_bits": "",
            "payload_bytes": []
        }
    
    # Read Payload Length (next 32 bits)
    length_str = "".join(str(b) for b in extracted_bits[32:64])
    payload_len = int(length_str, 2)
    
    if 64 + payload_len > total_bits:
        return {
            "is_valid_stego": False,
            "error": f"Corrupt header: specified payload length {payload_len} bits exceeds total image capacity ({total_bits - 64} bits).",
            "payload_bits": "",
            "payload_bytes": []
        }
    
    # Extract Payload
    payload_bits_list = extracted_bits[64 : 64 + payload_len]
    payload_bits = "".join(str(b) for b in payload_bits_list)
    
    # Group into bytes
    payload_bytes = []
    for i in range(0, len(payload_bits), 8):
        byte_chunk = payload_bits[i:i+8]
        if len(byte_chunk) == 8:
            payload_bytes.append(int(byte_chunk, 2))
            
    return {
        "is_valid_stego": True,
        "error": None,
        "magic_hex": f"0x{extracted_magic:08X}",
        "payload_bit_count": payload_len,
        "payload_byte_count": len(payload_bytes),
        "payload_bits": payload_bits,
        "payload_bytes": payload_bytes
    }

def generate_bitplane_image(image_input: Image.Image) -> Tuple[Image.Image, str]:
    """Extracts the LSB plane and amplifies it to 0 or 255 to make the hidden bit pattern visible."""
    img = image_input.convert('RGB')
    arr = np.array(img, dtype=np.uint8)
    lsb_plane = (arr & 1) * 255
    
    bitplane_img = Image.fromarray(lsb_plane.astype(np.uint8), 'RGB')
    
    buf = io.BytesIO()
    bitplane_img.save(buf, format="PNG")
    b64_str = base64.b64encode(buf.getvalue()).decode('utf-8')
    
    return bitplane_img, f"data:image/png;base64,{b64_str}"

def image_to_base64(img: Image.Image, format: str = "PNG") -> str:
    """Converts a PIL image to a Base64 data URL string."""
    buf = io.BytesIO()
    img.save(buf, format=format)
    b64 = base64.b64encode(buf.getvalue()).decode('utf-8')
    return f"data:image/{format.lower()};base64,{b64}"

def calculate_image_metrics(cover_image: Image.Image, stego_image: Image.Image) -> Dict[str, Any]:
    """Calculates MSE, PSNR (dB), and generates amplified pixel difference heatmap comparing cover and stego images."""
    cover_rgb = cover_image.convert('RGB')
    stego_rgb = stego_image.convert('RGB')
    
    # Ensure same size for metric computation
    if cover_rgb.size != stego_rgb.size:
        stego_rgb = stego_rgb.resize(cover_rgb.size)
        
    arr_c = np.array(cover_rgb, dtype=np.float64)
    arr_s = np.array(stego_rgb, dtype=np.float64)
    
    diff = arr_c - arr_s
    mse = np.mean(diff ** 2)
    
    if mse == 0:
        psnr = 100.0  # Identical images
    else:
        psnr = 10.0 * np.log10((255.0 ** 2) / mse)
        
    # Generate difference heatmap amplified by 100x
    diff_abs = np.abs(arr_c - arr_s)
    heatmap_arr = np.clip(diff_abs * 255.0, 0, 255).astype(np.uint8)
    
    # Create vivid cyan/emerald overlay for modified pixels
    colored_heatmap = np.zeros_like(heatmap_arr)
    modified_mask = (diff_abs > 0)
    colored_heatmap[:, :, 0] = np.where(modified_mask[:, :, 0], 255, 0)  # Red/Magenta channel
    colored_heatmap[:, :, 1] = np.where(modified_mask[:, :, 1], 230, 0)  # Green channel
    colored_heatmap[:, :, 2] = np.where(modified_mask[:, :, 2], 50, 0)   # Blue channel
    
    heatmap_img = Image.fromarray(colored_heatmap, 'RGB')
    heatmap_b64 = image_to_base64(heatmap_img, 'PNG')
    
    # Calculate percentage of modified pixels
    total_pixels = cover_rgb.size[0] * cover_rgb.size[1]
    modified_pixels_count = int(np.sum(np.any(diff_abs > 0, axis=2)))
    mod_pct = round((modified_pixels_count / max(1, total_pixels)) * 100.0, 4)
    
    return {
        "mse": round(float(mse), 6),
        "psnr_db": round(float(psnr), 2),
        "total_pixels": total_pixels,
        "modified_pixels": modified_pixels_count,
        "modified_percent": mod_pct,
        "imperceptibility_rating": (
            "Imperceptible (PSNR > 70 dB, pristine high-fidelity carrier retention)"
            if psnr > 70.0 else
            "High Quality (PSNR > 50 dB, imperceptible to human visual system)"
            if psnr > 50.0 else
            "Noticeable Degradation (PSNR < 40 dB)"
        ),
        "difference_heatmap_b64": heatmap_b64
    }

