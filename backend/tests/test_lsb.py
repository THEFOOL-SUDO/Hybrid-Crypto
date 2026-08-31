import pytest
from PIL import Image
from backend.stego.lsb import (
    calculate_capacity,
    embed_lsb,
    extract_lsb,
    MAGIC_HEADER
)

def test_lsb_capacity_and_roundtrip():
    # Create test image 50x50 RGB (50*50*3 = 7500 bits capacity)
    img = Image.new("RGB", (50, 50), color=(128, 64, 200))
    cap = calculate_capacity(img)
    assert cap["max_capacity_bits"] == 7500
    assert cap["usable_capacity_bits"] == 7500 - 64
    
    # Test payload
    payload_bits = "1011001111000101010111100010101011110000"
    stego_img, stats = embed_lsb(img, payload_bits)
    
    assert stats["payload_bits"] == len(payload_bits)
    
    extract_res = extract_lsb(stego_img)
    assert extract_res["is_valid_stego"] is True
    assert extract_res["payload_bits"] == payload_bits

def test_lsb_capacity_overflow():
    img = Image.new("RGB", (4, 4), color=(10, 20, 30))  # 4*4*3 = 48 bits total
    # Need 64 bits for header alone
    with pytest.raises(ValueError, match="Payload requires"):
        embed_lsb(img, "1010")

def test_non_stego_image_extraction():
    img = Image.new("RGB", (50, 50), color=(0, 0, 0))
    res = extract_lsb(img)
    assert res["is_valid_stego"] is False
    assert "Invalid or missing Stego Magic Header" in res["error"]
