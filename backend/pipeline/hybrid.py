from typing import List, Dict, Any, Union
from PIL import Image
import io

try:
    from ..crypto.hill import hill_encrypt, hill_decrypt, validate_hill_key
    from ..crypto.sdes import sdes_encrypt_text, sdes_decrypt_bytes, parse_sdes_key
    from ..stego.lsb import embed_lsb, extract_lsb, generate_bitplane_image, image_to_base64, calculate_capacity
except (ImportError, ValueError):
    from crypto.hill import hill_encrypt, hill_decrypt, validate_hill_key
    from crypto.sdes import sdes_encrypt_text, sdes_decrypt_bytes, parse_sdes_key
    from stego.lsb import embed_lsb, extract_lsb, generate_bitplane_image, image_to_base64, calculate_capacity

def execute_hybrid_encrypt(
    plaintext: str,
    hill_matrix: List[List[int]],
    sdes_key: Union[str, int],
    cover_image: Image.Image
) -> Dict[str, Any]:
    """Executes the complete Hybrid Encryption Pipeline: Plaintext -> Hill -> S-DES -> LSB Steganography."""
    
    # 1. Validation
    hill_val = validate_hill_key(hill_matrix)
    if not hill_val["is_valid"]:
        raise ValueError(f"Hill Cipher Key Error: {hill_val['error']}")
    
    parsed_sdes_key = parse_sdes_key(sdes_key)
    
    # 2. Stage 1: Hill Cipher Encryption
    hill_result = hill_encrypt(plaintext, hill_matrix)
    hill_ciphertext = hill_result["ciphertext"]
    
    # 3. Stage 2: S-DES Encryption
    sdes_result = sdes_encrypt_text(hill_ciphertext, parsed_sdes_key)
    sdes_bitstream = sdes_result["ciphertext_bin"]
    sdes_bytes = sdes_result["ciphertext_bytes"]
    
    # 4. Stage 3: LSB Steganography Embedding
    stego_img, stego_stats = embed_lsb(cover_image, sdes_bitstream)
    
    # Generate visualization artifacts
    stego_b64 = image_to_base64(stego_img, format="PNG")
    _, bitplane_b64 = generate_bitplane_image(stego_img)
    _, cover_bitplane_b64 = generate_bitplane_image(cover_image)
    
    return {
        "success": True,
        "stages": {
            "input": {
                "original_plaintext": plaintext,
                "cleaned_plaintext": hill_result["plaintext_clean"],
                "padded_plaintext": hill_result["plaintext_padded"],
                "pad_count": hill_result["pad_count"]
            },
            "hill_cipher": {
                "dimension": hill_result["dimension"],
                "matrix": hill_result["key_matrix"],
                "intermediate_ciphertext": hill_ciphertext,
                "traces": hill_result["traces"]
            },
            "sdes": {
                "key_10bit": sdes_result["key_10bit"],
                "key_bin": sdes_result["key_bin"],
                "key_trace": sdes_result["key_trace"],
                "ciphertext_hex": sdes_result["ciphertext_hex"],
                "ciphertext_bin": sdes_result["ciphertext_bin"],
                "byte_count": len(sdes_bytes),
                "traces": sdes_result["byte_traces"]
            },
            "steganography": {
                "stego_stats": stego_stats,
                "stego_image_b64": stego_b64,
                "stego_bitplane_b64": bitplane_b64,
                "cover_bitplane_b64": cover_bitplane_b64
            }
        }
    }

def execute_hybrid_decrypt(
    stego_image: Image.Image,
    hill_matrix: List[List[int]],
    sdes_key: Union[str, int]
) -> Dict[str, Any]:
    """Executes the reverse Hybrid Decryption Pipeline: Stego Image -> LSB Extract -> S-DES Decrypt -> Hill Decrypt."""
    
    # 1. Validation
    hill_val = validate_hill_key(hill_matrix)
    if not hill_val["is_valid"]:
        raise ValueError(f"Hill Cipher Key Error: {hill_val['error']}")
    
    parsed_sdes_key = parse_sdes_key(sdes_key)
    
    # 2. Stage 1: LSB Extraction
    extract_result = extract_lsb(stego_image)
    if not extract_result["is_valid_stego"]:
        raise ValueError(f"Steganography Extraction Failed: {extract_result['error']}")
    
    extracted_bytes = extract_result["payload_bytes"]
    extracted_bits = extract_result["payload_bits"]
    
    # 3. Stage 2: S-DES Decryption
    sdes_result = sdes_decrypt_bytes(extracted_bytes, parsed_sdes_key)
    intermediate_hill_cipher = sdes_result["plaintext"]
    
    # 4. Stage 3: Hill Cipher Decryption
    hill_result = hill_decrypt(intermediate_hill_cipher, hill_matrix)
    recovered_plaintext = hill_result["plaintext"]
    
    _, bitplane_b64 = generate_bitplane_image(stego_image)
    
    return {
        "success": True,
        "stages": {
            "steganography_extraction": {
                "magic_hex": extract_result["magic_hex"],
                "payload_bit_count": extract_result["payload_bit_count"],
                "payload_byte_count": extract_result["payload_byte_count"],
                "extracted_bits": extracted_bits,
                "extracted_bytes": extracted_bytes,
                "extracted_hex": "".join(f"{b:02X}" for b in extracted_bytes),
                "bitplane_b64": bitplane_b64
            },
            "sdes_decryption": {
                "key_10bit": sdes_result["key_10bit"],
                "key_bin": sdes_result["key_bin"],
                "key_trace": sdes_result["key_trace"],
                "intermediate_hill_cipher": intermediate_hill_cipher,
                "traces": sdes_result["byte_traces"]
            },
            "hill_decryption": {
                "dimension": hill_result["dimension"],
                "key_matrix": hill_result["key_matrix"],
                "inv_matrix": hill_result["inv_matrix"],
                "recovered_plaintext": recovered_plaintext,
                "traces": hill_result["traces"]
            }
        },
        "recovered_plaintext": recovered_plaintext
    }
