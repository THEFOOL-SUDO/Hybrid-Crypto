import pytest
from PIL import Image
import io
import base64
from backend.pipeline.hybrid import execute_hybrid_encrypt, execute_hybrid_decrypt
from backend.crypto.hill import generate_coprime_matrix, validate_hill_key
from backend.crypto.sdes import sanitize_hex_string
from backend.crypto.analysis import (
    calculate_shannon_entropy,
    analyze_frequency_distribution,
    calculate_sdes_avalanche,
    calculate_hill_diffusion
)
from backend.stego.lsb import calculate_image_metrics

def test_full_hybrid_pipeline_roundtrip_2x2():
    matrix_2x2 = [[9, 4], [5, 7]]
    sdes_key = "1010000010"
    plaintext = "TOP SECRET MESSAGE 2026"
    cover_img = Image.new("RGB", (100, 100), color=(80, 120, 160))
    
    # 1. Encrypt
    enc_res = execute_hybrid_encrypt(plaintext, matrix_2x2, sdes_key, cover_img)
    assert enc_res["success"] is True
    assert "stego_image_b64" in enc_res["stages"]["steganography"]
    assert "image_metrics" in enc_res["stages"]["steganography"]
    assert enc_res["stages"]["steganography"]["image_metrics"]["psnr_db"] > 50.0
    
    # Extract stego image from b64
    b64_data = enc_res["stages"]["steganography"]["stego_image_b64"].split(",")[1]
    stego_pil = Image.open(io.BytesIO(base64.b64decode(b64_data)))
    
    # 2. Decrypt
    dec_res = execute_hybrid_decrypt(stego_pil, matrix_2x2, sdes_key)
    assert dec_res["success"] is True
    assert "diagnostics" in dec_res
    assert len(dec_res["diagnostics"]) >= 3
    
    expected_clean_padded = enc_res["stages"]["input"]["padded_plaintext"]
    assert dec_res["recovered_plaintext"] == expected_clean_padded

def test_full_hybrid_pipeline_roundtrip_3x3():
    matrix_3x3 = [[6, 24, 1], [13, 16, 10], [20, 17, 15]]
    sdes_key = "1110001110"
    plaintext = "CONFIDENTIAL PROJECT"
    cover_img = Image.new("RGB", (80, 80), color=(200, 150, 90))
    
    enc_res = execute_hybrid_encrypt(plaintext, matrix_3x3, sdes_key, cover_img)
    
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

def test_coprime_matrix_generator():
    mat2 = generate_coprime_matrix(2)
    assert mat2["dimension"] == 2
    assert validate_hill_key(mat2["matrix"])["is_valid"] is True
    
    mat3 = generate_coprime_matrix(3)
    assert mat3["dimension"] == 3
    assert validate_hill_key(mat3["matrix"])["is_valid"] is True

def test_hex_sanitization():
    assert sanitize_hex_string("0x1A 0x2B") == [26, 43]
    assert sanitize_hex_string("a3:f8:12") == [163, 248, 18]
    assert sanitize_hex_string("1a2b3c") == [26, 43, 60]
    assert sanitize_hex_string("ABC") == [10, 188]  # Pads to 0ABC -> [10, 188]
    
    with pytest.raises(ValueError, match="Invalid hexadecimal"):
        sanitize_hex_string("XYZ123")

def test_entropy_and_frequency_analysis():
    entropy_data = calculate_shannon_entropy("A" * 100)
    assert entropy_data["entropy"] == 0.0
    
    rand_entropy = calculate_shannon_entropy("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
    assert rand_entropy["entropy"] > 4.0
    
    freq = analyze_frequency_distribution("HELLO WORLD")
    assert freq["total_letters"] == 10
    assert len(freq["unigrams"]) == 26

def test_sdes_avalanche_calculation():
    res = calculate_sdes_avalanche("1010000010", 65, 0, "key")
    assert "stage_metrics" in res
    assert 0 <= res["stage_metrics"]["final_flipped_bits"] <= 8

def test_stego_image_quality_metrics():
    img1 = Image.new("RGB", (30, 30), color=(100, 150, 200))
    img2 = Image.new("RGB", (30, 30), color=(100, 150, 201))  # 1 unit difference on blue channel
    
    metrics = calculate_image_metrics(img1, img2)
    assert metrics["mse"] > 0
    assert metrics["psnr_db"] > 40.0
    assert metrics["modified_pixels"] == 900
    assert "difference_heatmap_b64" in metrics
