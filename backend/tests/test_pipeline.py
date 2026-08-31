import pytest
from PIL import Image
import io
from backend.pipeline.hybrid import execute_hybrid_encrypt, execute_hybrid_decrypt

def test_full_hybrid_pipeline_roundtrip_2x2():
    matrix_2x2 = [[9, 4], [5, 7]]
    sdes_key = "1010000010"
    plaintext = "TOP SECRET MESSAGE 2026"
    cover_img = Image.new("RGB", (100, 100), color=(80, 120, 160))
    
    # 1. Encrypt
    enc_res = execute_hybrid_encrypt(plaintext, matrix_2x2, sdes_key, cover_img)
    assert enc_res["success"] is True
    assert "stego_image_b64" in enc_res["stages"]["steganography"]
    
    # Extract stego image from b64
    import base64
    b64_data = enc_res["stages"]["steganography"]["stego_image_b64"].split(",")[1]
    stego_pil = Image.open(io.BytesIO(base64.b64decode(b64_data)))
    
    # 2. Decrypt
    dec_res = execute_hybrid_decrypt(stego_pil, matrix_2x2, sdes_key)
    assert dec_res["success"] is True
    
    expected_clean_padded = enc_res["stages"]["input"]["padded_plaintext"]
    assert dec_res["recovered_plaintext"] == expected_clean_padded

def test_full_hybrid_pipeline_roundtrip_3x3():
    matrix_3x3 = [[6, 24, 1], [13, 16, 10], [20, 17, 15]]
    sdes_key = "1110001110"
    plaintext = "CONFIDENTIAL PROJECT"
    cover_img = Image.new("RGB", (80, 80), color=(200, 150, 90))
    
    enc_res = execute_hybrid_encrypt(plaintext, matrix_3x3, sdes_key, cover_img)
    
    import base64
    b64_data = enc_res["stages"]["steganography"]["stego_image_b64"].split(",")[1]
    stego_pil = Image.open(io.BytesIO(base64.b64decode(b64_data)))
    
    dec_res = execute_hybrid_decrypt(stego_pil, matrix_3x3, sdes_key)
    assert dec_res["recovered_plaintext"] == enc_res["stages"]["input"]["padded_plaintext"]

def test_hybrid_pipeline_invalid_key_fails():
    matrix_non_inv = [[2, 4], [4, 8]]
    sdes_key = "1010000010"
    cover_img = Image.new("RGB", (50, 50), color=(100, 100, 100))
    
    with pytest.raises(ValueError, match="Hill Cipher Key Error"):
        execute_hybrid_encrypt("SECRET", matrix_non_inv, sdes_key, cover_img)
