from typing import List, Tuple, Dict, Any, Union

# Standard S-DES Permutations (1-indexed for reference, converted to 0-indexed)
P10_TABLE = [2, 4, 1, 6, 3, 9, 0, 8, 7, 5]       # [3, 5, 2, 7, 4, 10, 1, 9, 8, 6]
P8_TABLE  = [5, 2, 6, 3, 7, 4, 9, 8]             # [6, 3, 7, 4, 8, 5, 10, 9]
IP_TABLE  = [1, 5, 2, 0, 3, 7, 4, 6]             # [2, 6, 3, 1, 4, 8, 5, 7]
IP_INV_TABLE = [3, 0, 2, 4, 6, 1, 7, 5]         # [4, 1, 3, 5, 7, 2, 8, 6]
EP_TABLE  = [3, 0, 1, 2, 1, 2, 3, 0]             # [4, 1, 2, 3, 2, 3, 4, 1]
P4_TABLE  = [1, 3, 2, 0]                         # [2, 4, 3, 1]

S0_TABLE = [
    [1, 0, 3, 2],
    [3, 2, 1, 0],
    [0, 2, 1, 3],
    [3, 1, 3, 2]
]

S1_TABLE = [
    [0, 1, 2, 3],
    [2, 0, 1, 3],
    [3, 0, 1, 0],
    [2, 1, 0, 3]
]

def permute(bits: int, num_in_bits: int, table: List[int]) -> int:
    """Permutes bits according to index table (0-indexed from MSB to LSB)."""
    out = 0
    for idx in table:
        shift = (num_in_bits - 1 - idx)
        bit = (bits >> shift) & 1
        out = (out << 1) | bit
    return out

def left_shift(val: int, shift_count: int, bit_len: int = 5) -> int:
    """Performs circular left shift on an N-bit integer."""
    mask = (1 << bit_len) - 1
    val &= mask
    return ((val << shift_count) | (val >> (bit_len - shift_count))) & mask

def generate_subkeys(key_10bit: int) -> Tuple[int, int, Dict[str, Any]]:
    """Generates K1 and K2 from a 10-bit key, returning full trace."""
    key_10bit &= 0x3FF
    p10_key = permute(key_10bit, 10, P10_TABLE)
    
    left_5 = (p10_key >> 5) & 0x1F
    right_5 = p10_key & 0x1F
    
    # LS-1
    ls1_left = left_shift(left_5, 1, 5)
    ls1_right = left_shift(right_5, 1, 5)
    ls1_combined = (ls1_left << 5) | ls1_right
    k1 = permute(ls1_combined, 10, P8_TABLE)
    
    # LS-2 on the already shifted halves
    ls2_left = left_shift(ls1_left, 2, 5)
    ls2_right = left_shift(ls1_right, 2, 5)
    ls2_combined = (ls2_left << 5) | ls2_right
    k2 = permute(ls2_combined, 10, P8_TABLE)
    
    trace = {
        "raw_key_bin": f"{key_10bit:010b}",
        "p10_bin": f"{p10_key:010b}",
        "left_5": f"{left_5:05b}",
        "right_5": f"{right_5:05b}",
        "ls1_left": f"{ls1_left:05b}",
        "ls1_right": f"{ls1_right:05b}",
        "k1_bin": f"{k1:08b}",
        "ls2_left": f"{ls2_left:05b}",
        "ls2_right": f"{ls2_right:05b}",
        "k2_bin": f"{k2:08b}"
    }
    return k1, k2, trace

def fk_function(left_4: int, right_4: int, subkey: int) -> Tuple[int, Dict[str, Any]]:
    """Evaluates the round function f_K and returns new left 4 bits with trace."""
    left_4 &= 0x0F
    right_4 &= 0x0F
    subkey &= 0xFF
    
    # 1. Expansion/Permutation on right 4 bits
    ep_out = permute(right_4, 4, EP_TABLE)
    
    # 2. XOR with subkey
    xor_out = ep_out ^ subkey
    
    # 3. S-boxes
    s0_in = (xor_out >> 4) & 0x0F
    s1_in = xor_out & 0x0F
    
    row0 = ((s0_in >> 3) & 1) << 1 | (s0_in & 1)
    col0 = (s0_in >> 1) & 0x03
    s0_out = S0_TABLE[row0][col0]
    
    row1 = ((s1_in >> 3) & 1) << 1 | (s1_in & 1)
    col1 = (s1_in >> 1) & 0x03
    s1_out = S1_TABLE[row1][col1]
    
    s_combined = (s0_out << 2) | s1_out
    
    # 4. P4 permutation
    p4_out = permute(s_combined, 4, P4_TABLE)
    
    # 5. XOR with left 4 bits
    new_left = left_4 ^ p4_out
    
    trace = {
        "right_in": f"{right_4:04b}",
        "ep_out": f"{ep_out:08b}",
        "subkey": f"{subkey:08b}",
        "xor_out": f"{xor_out:08b}",
        "s0_in": f"{s0_in:04b}",
        "s0_lookup": f"row={row0}, col={col0} => {s0_out:02b}",
        "s1_in": f"{s1_in:04b}",
        "s1_lookup": f"row={row1}, col={col1} => {s1_out:02b}",
        "s_combined": f"{s_combined:04b}",
        "p4_out": f"{p4_out:04b}",
        "left_in": f"{left_4:04b}",
        "new_left": f"{new_left:04b}"
    }
    return new_left, trace

def sdes_encrypt_byte(byte_val: int, key_10bit: int) -> Tuple[int, Dict[str, Any]]:
    """Encrypts a single 8-bit byte using S-DES with full trace."""
    k1, k2, key_trace = generate_subkeys(key_10bit)
    byte_val &= 0xFF
    
    # Initial Permutation
    ip_out = permute(byte_val, 8, IP_TABLE)
    l0 = (ip_out >> 4) & 0x0F
    r0 = ip_out & 0x0F
    
    # Round 1 with K1
    l1, r1_trace = fk_function(l0, r0, k1)
    # After round 1, right half is unchanged r0
    
    # Switch halves (SW)
    l1_sw = r0
    r1_sw = l1
    
    # Round 2 with K2
    l2, r2_trace = fk_function(l1_sw, r1_sw, k2)
    # Output of round 2 before IP_INV is l2 + r1_sw
    pre_out = (l2 << 4) | r1_sw
    
    # Inverse Initial Permutation
    ciphertext_byte = permute(pre_out, 8, IP_INV_TABLE)
    
    trace = {
        "input_byte": byte_val,
        "input_bin": f"{byte_val:08b}",
        "ip_out": f"{ip_out:08b}",
        "round1": r1_trace,
        "swapped": f"{l1_sw:04b}{r1_sw:04b}",
        "round2": r2_trace,
        "pre_output": f"{pre_out:08b}",
        "ciphertext_byte": ciphertext_byte,
        "ciphertext_bin": f"{ciphertext_byte:08b}",
        "ciphertext_hex": f"{ciphertext_byte:02X}"
    }
    return ciphertext_byte, trace

def sdes_decrypt_byte(cipher_byte: int, key_10bit: int) -> Tuple[int, Dict[str, Any]]:
    """Decrypts a single 8-bit byte using S-DES (K2 in R1, K1 in R2)."""
    k1, k2, key_trace = generate_subkeys(key_10bit)
    cipher_byte &= 0xFF
    
    ip_out = permute(cipher_byte, 8, IP_TABLE)
    l0 = (ip_out >> 4) & 0x0F
    r0 = ip_out & 0x0F
    
    # Round 1 with K2
    l1, r1_trace = fk_function(l0, r0, k2)
    
    # Switch
    l1_sw = r0
    r1_sw = l1
    
    # Round 2 with K1
    l2, r2_trace = fk_function(l1_sw, r1_sw, k1)
    pre_out = (l2 << 4) | r1_sw
    
    plain_byte = permute(pre_out, 8, IP_INV_TABLE)
    
    trace = {
        "input_cipher_byte": cipher_byte,
        "input_bin": f"{cipher_byte:08b}",
        "ip_out": f"{ip_out:08b}",
        "round1": r1_trace,
        "swapped": f"{l1_sw:04b}{r1_sw:04b}",
        "round2": r2_trace,
        "pre_output": f"{pre_out:08b}",
        "plaintext_byte": plain_byte,
        "plaintext_bin": f"{plain_byte:08b}",
        "plaintext_char": chr(plain_byte) if 32 <= plain_byte <= 126 else f"\\x{plain_byte:02x}"
    }
    return plain_byte, trace

def parse_sdes_key(key_input: Union[str, int]) -> int:
    """Parses a 10-bit key from binary string or integer."""
    if isinstance(key_input, int):
        if 0 <= key_input <= 1023:
            return key_input
        raise ValueError(f"Integer key must be in range 0-1023, got {key_input}")
    
    clean = key_input.strip()
    if len(clean) == 10 and all(c in '01' for c in clean):
        return int(clean, 2)
    elif clean.isdigit() and 0 <= int(clean) <= 1023:
        return int(clean)
    else:
        raise ValueError(f"Invalid S-DES key: '{key_input}'. Must be a 10-bit binary string (e.g. '1010000010') or 0-1023 integer.")

def sdes_encrypt_text(text: str, key_input: Union[str, int]) -> Dict[str, Any]:
    """Encrypts ASCII string into ciphertext bytes."""
    key_10bit = parse_sdes_key(key_input)
    k1, k2, key_trace = generate_subkeys(key_10bit)
    
    cipher_bytes = []
    byte_traces = []
    
    for ch in text:
        byte_val = ord(ch) & 0xFF
        c_byte, b_trace = sdes_encrypt_byte(byte_val, key_10bit)
        cipher_bytes.append(c_byte)
        byte_traces.append({
            "char": ch,
            "trace": b_trace
        })
    
    hex_str = "".join(f"{b:02X}" for b in cipher_bytes)
    bin_str = "".join(f"{b:08b}" for b in cipher_bytes)
    
    return {
        "key_10bit": key_10bit,
        "key_bin": f"{key_10bit:010b}",
        "key_trace": key_trace,
        "plaintext": text,
        "ciphertext_bytes": cipher_bytes,
        "ciphertext_hex": hex_str,
        "ciphertext_bin": bin_str,
        "byte_traces": byte_traces
    }

def sdes_decrypt_bytes(cipher_bytes: List[int], key_input: Union[str, int]) -> Dict[str, Any]:
    """Decrypts list of bytes back to ASCII string."""
    key_10bit = parse_sdes_key(key_input)
    k1, k2, key_trace = generate_subkeys(key_10bit)
    
    plain_chars = []
    byte_traces = []
    
    for b in cipher_bytes:
        p_byte, b_trace = sdes_decrypt_byte(b, key_10bit)
        plain_chars.append(chr(p_byte))
        byte_traces.append({
            "cipher_byte": b,
            "trace": b_trace
        })
    
    recovered_text = "".join(plain_chars)
    return {
        "key_10bit": key_10bit,
        "key_bin": f"{key_10bit:010b}",
        "key_trace": key_trace,
        "ciphertext_bytes": cipher_bytes,
        "ciphertext_hex": "".join(f"{b:02X}" for b in cipher_bytes),
        "plaintext": recovered_text,
        "byte_traces": byte_traces
    }

def sanitize_hex_string(hex_input: str) -> List[int]:
    """Sanitizes flexible hex string formats (e.g., '0x1A 0x2B', 'A3:F8:12', '1a 2b', 'ABC') into byte integers."""
    import re
    if not hex_input or not hex_input.strip():
        return []
        
    # Remove prefixes, separators, colons, spaces
    clean = re.sub(r'0x|0X|[\s,:\-_]', '', hex_input.strip())
    
    if not clean:
        return []
        
    # Validate characters
    if not all(c in '0123456789ABCDEFabcdef' for c in clean):
        invalid_chars = [c for c in clean if c not in '0123456789ABCDEFabcdef']
        raise ValueError(f"Invalid hexadecimal characters encountered: {', '.join(repr(c) for c in invalid_chars[:5])}")
        
    # If odd length, pad with leading '0'
    if len(clean) % 2 != 0:
        clean = '0' + clean
        
    return [int(clean[i:i+2], 16) for i in range(0, len(clean), 2)]

