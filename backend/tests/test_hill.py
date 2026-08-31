import pytest
from backend.crypto.hill import (
    validate_hill_key,
    matrix_determinant,
    mod_inverse,
    hill_encrypt,
    hill_decrypt,
    keyphrase_to_matrix
)

def test_hill_key_validation_2x2():
    # Invertible 2x2 matrix: [[9, 4], [5, 7]] => det = 63 - 20 = 43 = 17 mod 26. gcd(17, 26) = 1.
    val = validate_hill_key([[9, 4], [5, 7]])
    assert val["is_valid"] is True
    assert val["det_mod"] == 17
    assert val["det_inv"] == 23  # 17 * 23 = 391 = 15*26 + 1 = 1 mod 26

def test_hill_key_validation_non_invertible():
    # [[2, 4], [4, 8]] => det = 0 mod 26
    val = validate_hill_key([[2, 4], [4, 8]])
    assert val["is_valid"] is False
    
    # [[2, 1], [4, 6]] => det = 12 - 4 = 8. gcd(8, 26) = 2 != 1
    val2 = validate_hill_key([[2, 1], [4, 6]])
    assert val2["is_valid"] is False

def test_hill_key_validation_3x3():
    # [[6, 24, 1], [13, 16, 10], [20, 17, 15]]
    # Keyphrase "GYBNQKURP"
    matrix = [[6, 24, 1], [13, 16, 10], [20, 17, 15]]
    val = validate_hill_key(matrix)
    assert val["is_valid"] is True

def test_hill_encryption_decryption_roundtrip_2x2():
    matrix = [[9, 4], [5, 7]]
    plaintext = "APPLIED CRYPTOGRAPHY"
    
    enc = hill_encrypt(plaintext, matrix)
    assert enc["ciphertext"] is not None
    assert len(enc["ciphertext"]) == len(enc["plaintext_padded"])
    
    dec = hill_decrypt(enc["ciphertext"], matrix)
    assert dec["plaintext"] == enc["plaintext_padded"]

def test_hill_encryption_decryption_roundtrip_3x3():
    matrix = [[6, 24, 1], [13, 16, 10], [20, 17, 15]]
    plaintext = "ACT"
    
    enc = hill_encrypt(plaintext, matrix)
    dec = hill_decrypt(enc["ciphertext"], matrix)
    assert dec["plaintext"] == "ACT"
