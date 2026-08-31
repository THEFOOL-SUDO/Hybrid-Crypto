import pytest
from backend.crypto.sdes import (
    generate_subkeys,
    sdes_encrypt_byte,
    sdes_decrypt_byte,
    sdes_encrypt_text,
    sdes_decrypt_bytes,
    parse_sdes_key
)

def test_sdes_key_generation():
    # Stallings textbook test: Key = 1010000010
    key_val = int("1010000010", 2)
    k1, k2, trace = generate_subkeys(key_val)
    
    # Check trace generation
    assert trace["raw_key_bin"] == "1010000010"
    assert len(trace["k1_bin"]) == 8
    assert len(trace["k2_bin"]) == 8

def test_sdes_byte_roundtrip():
    key = "1010000010"
    parsed_key = parse_sdes_key(key)
    
    for byte_val in range(256):
        c_byte, enc_trace = sdes_encrypt_byte(byte_val, parsed_key)
        p_byte, dec_trace = sdes_decrypt_byte(c_byte, parsed_key)
        assert p_byte == byte_val, f"Failed for byte {byte_val}"

def test_sdes_text_roundtrip():
    key = "1110001110"
    text = "HELLO WORLD 123 !?"
    
    enc = sdes_encrypt_text(text, key)
    assert len(enc["ciphertext_bytes"]) == len(text)
    
    dec = sdes_decrypt_bytes(enc["ciphertext_bytes"], key)
    assert dec["plaintext"] == text
