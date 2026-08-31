import time
from typing import List, Dict, Any, Tuple
from .sdes import sdes_encrypt_byte, sdes_decrypt_byte, sdes_encrypt_text
from .hill import matrix_mod_inverse, clean_plaintext, validate_hill_key

def sdes_bruteforce_crack(known_plain_byte: int, target_cipher_byte: int) -> Dict[str, Any]:
    """Brute forces all 1024 possible S-DES keys to find keys matching a known plaintext/ciphertext byte pair."""
    known_plain_byte &= 0xFF
    target_cipher_byte &= 0xFF
    
    start_time = time.perf_counter()
    matching_keys = []
    
    for key in range(1024):
        c_byte, _ = sdes_encrypt_byte(known_plain_byte, key)
        if c_byte == target_cipher_byte:
            matching_keys.append({
                "key_int": key,
                "key_bin": f"{key:010b}",
                "key_hex": f"0x{key:03X}"
            })
            
    elapsed_ms = (time.perf_counter() - start_time) * 1000.0
    
    return {
        "known_plain_byte": known_plain_byte,
        "known_plain_bin": f"{known_plain_byte:08b}",
        "target_cipher_byte": target_cipher_byte,
        "target_cipher_bin": f"{target_cipher_byte:08b}",
        "total_keys_tested": 1024,
        "matching_keys_count": len(matching_keys),
        "matching_keys": matching_keys,
        "elapsed_ms": round(elapsed_ms, 3),
        "analysis": f"Search space is only 2^10 = 1024 keys. A brute force search completed in {elapsed_ms:.2f} ms on a single CPU thread, demonstrating why S-DES is strictly educational and completely insecure against modern computing power."
    }

def hill_known_plaintext_attack(known_plaintext: str, known_ciphertext: str, dimension: int = 2) -> Dict[str, Any]:
    """Attempts to recover the Hill Cipher key matrix using Known-Plaintext Attack: K = P^(-1) * C (mod 26)."""
    p_clean = clean_plaintext(known_plaintext)
    c_clean = clean_plaintext(known_ciphertext)
    
    needed_chars = dimension * dimension
    if len(p_clean) < needed_chars or len(c_clean) < needed_chars:
        return {
            "success": False,
            "error": f"Known plaintext and ciphertext must each have at least {needed_chars} characters for a {dimension}x{dimension} matrix attack."
        }
    
    # Build P and C matrices (each row is a block vector)
    p_matrix = []
    c_matrix = []
    for r in range(dimension):
        p_row = [ord(p_clean[r * dimension + c]) - ord('A') for c in range(dimension)]
        c_row = [ord(c_clean[r * dimension + c]) - ord('A') for c in range(dimension)]
        p_matrix.append(p_row)
        c_matrix.append(c_row)
    
    p_inv = matrix_mod_inverse(p_matrix, 26)
    if p_inv is None:
        return {
            "success": False,
            "p_matrix": p_matrix,
            "error": "The chosen known plaintext block matrix is not invertible modulo 26. Try selecting a different set of known plaintext blocks."
        }
    
    # K = P^(-1) * C (mod 26)
    recovered_key = [[0]*dimension for _ in range(dimension)]
    for r in range(dimension):
        for c in range(dimension):
            val = sum(p_inv[r][k] * c_matrix[k][c] for k in range(dimension)) % 26
            recovered_key[r][c] = val
            
    val_check = validate_hill_key(recovered_key, 26)
    
    return {
        "success": True,
        "dimension": dimension,
        "p_matrix": p_matrix,
        "p_inv_matrix": p_inv,
        "c_matrix": c_matrix,
        "recovered_key_matrix": recovered_key,
        "is_valid_key": val_check["is_valid"],
        "analysis": f"Because Hill Cipher is linear (C = P * K mod 26), an attacker with {dimension} known plaintext-ciphertext block pairs can solve the matrix equation K = P^(-1) * C mod 26 in O(n^3) time without any brute force."
    }
