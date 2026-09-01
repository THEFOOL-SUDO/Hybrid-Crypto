from typing import List, Dict, Any, Union, Optional
from PIL import Image
import io
import json

try:
    from ..crypto.hill import hill_encrypt, hill_decrypt, validate_hill_key
    from ..crypto.sdes import sdes_encrypt_text, sdes_decrypt_bytes, parse_sdes_key
    from ..crypto.analysis import calculate_shannon_entropy, analyze_frequency_distribution
    from ..stego.lsb import (
        embed_lsb,
        extract_lsb,
        generate_bitplane_image,
        image_to_base64,
        calculate_capacity,
        calculate_image_metrics
    )
except (ImportError, ValueError):
    from crypto.hill import hill_encrypt, hill_decrypt, validate_hill_key
    from crypto.sdes import sdes_encrypt_text, sdes_decrypt_bytes, parse_sdes_key
    from crypto.analysis import calculate_shannon_entropy, analyze_frequency_distribution
    from stego.lsb import (
        embed_lsb,
        extract_lsb,
        generate_bitplane_image,
        image_to_base64,
        calculate_capacity,
        calculate_image_metrics
    )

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
    
    # Generate visualization artifacts & metrics
    stego_b64 = image_to_base64(stego_img, format="PNG")
    _, bitplane_b64 = generate_bitplane_image(stego_img)
    _, cover_bitplane_b64 = generate_bitplane_image(cover_image)
    image_metrics = calculate_image_metrics(cover_image, stego_img)
    
    # Shannon Entropy analysis of intermediate states
    plain_entropy = calculate_shannon_entropy(hill_result["plaintext_padded"])
    cipher_entropy = calculate_shannon_entropy(sdes_result["ciphertext_hex"])
    
    return {
        "success": True,
        "stages": {
            "input": {
                "original_plaintext": plaintext,
                "cleaned_plaintext": hill_result["plaintext_clean"],
                "padded_plaintext": hill_result["plaintext_padded"],
                "pad_count": hill_result["pad_count"],
                "entropy": plain_entropy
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
                "entropy": cipher_entropy,
                "traces": sdes_result["byte_traces"]
            },
            "steganography": {
                "stego_stats": stego_stats,
                "image_metrics": image_metrics,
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
    """
    Executes the reverse Hybrid Decryption Pipeline with multi-stage diagnostic telemetry:
    Stage 1: Stego Image -> LSB Extract
    Stage 2: S-DES Decrypt Bytes
    Stage 3: Hill Invert Matrix & Decrypt Plaintext
    """
    diagnostics = []
    
    # 1. Validation of Hill matrix
    hill_val = validate_hill_key(hill_matrix)
    if not hill_val["is_valid"]:
        diagnostics.append({
            "stage": "Key Validation",
            "status": "FAILED",
            "message": f"Hill key matrix is invalid: {hill_val['error']}"
        })
        raise ValueError(f"Hill Cipher Key Error: {hill_val['error']}")
    
    try:
        parsed_sdes_key = parse_sdes_key(sdes_key)
    except Exception as e:
        diagnostics.append({
            "stage": "Key Validation",
            "status": "FAILED",
            "message": f"Invalid S-DES key format: {str(e)}"
        })
        raise ValueError(f"S-DES Key Error: {str(e)}")
        
    diagnostics.append({
        "stage": "Key Validation",
        "status": "PASSED",
        "message": f"Hill matrix ({hill_val['dimension']}x{hill_val['dimension']}, det={hill_val['det_mod']}) and S-DES key ({parsed_sdes_key:010b}) verified."
    })
    
    # 2. Stage 1: LSB Extraction
    extract_result = extract_lsb(stego_image)
    if not extract_result["is_valid_stego"]:
        diagnostics.append({
            "stage": "Stage 1: Steganography LSB Extraction",
            "status": "FAILED",
            "message": extract_result["error"]
        })
        raise ValueError(f"Steganography Extraction Failed: {extract_result['error']}")
    
    extracted_bytes = extract_result["payload_bytes"]
    extracted_bits = extract_result["payload_bits"]
    
    diagnostics.append({
        "stage": "Stage 1: Steganography LSB Extraction",
        "status": "PASSED",
        "message": f"Magic header matched ({extract_result['magic_hex']}). Extracted {len(extracted_bytes)} ciphertext bytes ({extract_result['payload_bit_count']} bits)."
    })
    
    # 3. Stage 2: S-DES Decryption
    sdes_result = sdes_decrypt_bytes(extracted_bytes, parsed_sdes_key)
    raw_sdes_text = sdes_result["plaintext"]
    
    # Diagnostic check on S-DES output: Should be uppercase ASCII letters A-Z for Hill Cipher
    non_alpha_count = sum(1 for c in raw_sdes_text if not c.isalpha())
    alpha_ratio = (len(raw_sdes_text) - non_alpha_count) / max(1, len(raw_sdes_text))
    
    if non_alpha_count > 0 and alpha_ratio < 0.7:
        diagnostics.append({
            "stage": "Stage 2: S-DES Decryption",
            "status": "WARNING",
            "message": f"S-DES decryption yielded non-alphabetic byte stream ({non_alpha_count}/{len(raw_sdes_text)} non-A-Z chars). S-DES key '0b{parsed_sdes_key:010b}' is likely incorrect."
        })
    else:
        diagnostics.append({
            "stage": "Stage 2: S-DES Decryption",
            "status": "PASSED",
            "message": f"S-DES inverted {len(extracted_bytes)} bytes using subkeys K2 & K1. Result: '{raw_sdes_text}'"
        })
    
    # 4. Stage 3: Hill Cipher Decryption
    clean_hill_cipher = "".join([c.upper() for c in raw_sdes_text if c.isalpha()])
    n = hill_val["dimension"]
    
    # If the clean length is not a multiple of n, check why
    if len(clean_hill_cipher) % n != 0:
        diagnostics.append({
            "stage": "Stage 3: Hill Matrix Decryption",
            "status": "FAILED",
            "message": (
                f"Decrypted text length ({len(clean_hill_cipher)} characters) is not a multiple of Hill matrix dimension ({n}). "
                "This almost certainly indicates the S-DES key was incorrect and corrupted the intermediate Hill ciphertext block structure."
            )
        })
        raise ValueError(
            f"Decryption Error: S-DES decrypted text yielded {len(clean_hill_cipher)} valid letters, which does not form complete {n}-letter Hill blocks. "
            "Please verify your 10-bit S-DES key and Hill matrix."
        )
        
    try:
        hill_result = hill_decrypt(clean_hill_cipher, hill_matrix)
        recovered_plaintext = hill_result["plaintext"]
        
        diagnostics.append({
            "stage": "Stage 3: Hill Matrix Decryption",
            "status": "PASSED",
            "message": f"Modular matrix inversion completed successfully. Recovered: '{recovered_plaintext}'"
        })
    except Exception as e:
        diagnostics.append({
            "stage": "Stage 3: Hill Matrix Decryption",
            "status": "FAILED",
            "message": f"Hill decryption failed: {str(e)}"
        })
        raise ValueError(f"Hill Decryption Failed: {str(e)}")
    
    _, bitplane_b64 = generate_bitplane_image(stego_image)
    
    return {
        "success": True,
        "diagnostics": diagnostics,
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
                "intermediate_hill_cipher": raw_sdes_text,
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
