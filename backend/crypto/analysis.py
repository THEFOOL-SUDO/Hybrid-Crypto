import math
import collections
from typing import List, Dict, Any, Union, Tuple
from .sdes import parse_sdes_key, sdes_encrypt_byte, sdes_encrypt_text
from .hill import hill_encrypt, validate_hill_key, clean_plaintext

# Standard English letter frequencies (approximate percentages)
ENGLISH_LETTER_FREQUENCIES = {
    'E': 12.70, 'T': 9.06, 'A': 8.17, 'O': 7.51, 'I': 6.97, 'N': 6.75,
    'S': 6.33, 'H': 6.09, 'R': 5.99, 'D': 4.25, 'L': 4.03, 'C': 2.78,
    'U': 2.76, 'M': 2.41, 'W': 2.36, 'F': 2.23, 'G': 2.02, 'Y': 1.97,
    'P': 1.93, 'B': 1.29, 'V': 0.98, 'K': 0.77, 'J': 0.15, 'X': 0.15,
    'Q': 0.10, 'Z': 0.07
}

def calculate_shannon_entropy(data: Union[str, bytes, List[int]]) -> Dict[str, Any]:
    """Calculates Shannon Entropy in bits per symbol for a string, byte array, or integer list."""
    if not data:
        return {
            "entropy": 0.0,
            "max_possible_entropy": 0.0,
            "efficiency_percent": 0.0,
            "length": 0,
            "unique_symbols": 0,
            "interpretation": "Empty input"
        }
    
    if isinstance(data, str):
        symbols = list(data)
    elif isinstance(data, (bytes, bytearray)):
        symbols = list(data)
    elif isinstance(data, list):
        symbols = data
    else:
        symbols = list(str(data))
        
    total_len = len(symbols)
    counts = collections.Counter(symbols)
    unique_count = len(counts)
    
    entropy = 0.0
    for count in counts.values():
        p = count / total_len
        if p > 0:
            entropy -= p * math.log2(p)
            
    # Max possible entropy for an alphabet of size unique_count (or 256 for bytes, 26 for letters)
    max_entropy = math.log2(unique_count) if unique_count > 1 else 1.0
    efficiency = (entropy / max_entropy * 100.0) if max_entropy > 0 else 100.0
    
    if entropy > 4.5:
        interpretation = "High Entropy (Near-uniform random distribution, typical of strong encryption or compressed payload)."
    elif entropy > 3.0:
        interpretation = "Moderate Entropy (Typical of polygraphic ciphers like Hill or structured ciphertext)."
    else:
        interpretation = "Low Entropy (Strong symbol redundancy and frequency bias, typical of unencrypted natural language)."
        
    return {
        "entropy": round(entropy, 4),
        "max_possible_entropy": round(max_entropy, 4),
        "efficiency_percent": round(efficiency, 2),
        "length": total_len,
        "unique_symbols": unique_count,
        "interpretation": interpretation
    }

def analyze_frequency_distribution(text: str) -> Dict[str, Any]:
    """Analyzes unigram and bigram letter frequencies and compares with standard English distribution."""
    clean = clean_plaintext(text)
    total_letters = len(clean)
    
    if total_letters == 0:
        return {
            "total_letters": 0,
            "unigrams": [],
            "bigrams": [],
            "chi_square_uniform": 0.0,
            "is_likely_random": False
        }
        
    unigram_counts = collections.Counter(clean)
    unigrams = []
    
    # Calculate unigrams for A-Z
    expected_uniform = total_letters / 26.0
    chi_sq_uniform = 0.0
    
    for i in range(26):
        char = chr(ord('A') + i)
        count = unigram_counts.get(char, 0)
        freq_pct = round((count / total_letters) * 100.0, 2)
        eng_pct = ENGLISH_LETTER_FREQUENCIES.get(char, 0.0)
        
        # Chi-square term against uniform distribution
        diff = count - expected_uniform
        chi_sq_uniform += (diff * diff) / expected_uniform
        
        unigrams.append({
            "letter": char,
            "count": count,
            "frequency_percent": freq_pct,
            "english_expected_percent": eng_pct
        })
        
    # Bigrams
    bigram_counts = collections.Counter([clean[i:i+2] for i in range(len(clean) - 1)])
    top_bigrams = [
        {"bigram": bg, "count": count, "frequency_percent": round((count / max(1, len(clean) - 1)) * 100.0, 2)}
        for bg, count in bigram_counts.most_common(8)
    ]
    
    # Critical value for chi-square with 25 degrees of freedom at p=0.05 is 37.65
    is_uniform = chi_sq_uniform < 37.65
    
    return {
        "total_letters": total_letters,
        "unigrams": unigrams,
        "bigrams": top_bigrams,
        "chi_square_uniform": round(chi_sq_uniform, 3),
        "is_likely_random": is_uniform,
        "randomness_summary": (
            "Distribution passes Chi-Square Uniformity Test (p > 0.05) - resembles randomized polygraphic ciphertext."
            if is_uniform else
            "Distribution exhibits non-uniform letter frequency peaks - retains structural frequency artifacts."
        )
    }

def calculate_sdes_avalanche(
    key_input: Union[str, int],
    plaintext_byte: int = 65,
    flip_bit_idx: int = 0,
    flip_target: str = "key"
) -> Dict[str, Any]:
    """
    Computes the Avalanche Effect in S-DES when flipping 1 bit in either the 10-bit key or the 8-bit plaintext byte.
    Returns bit difference across Round 1, Swap, and Final Ciphertext.
    """
    key_val = parse_sdes_key(key_input)
    plain_byte = plaintext_byte & 0xFF
    flip_bit_idx = max(0, min(9 if flip_target == "key" else 7, flip_bit_idx))
    
    # Baseline encryption
    base_cipher, base_trace = sdes_encrypt_byte(plain_byte, key_val)
    
    # Perturbed input
    if flip_target == "key":
        perturbed_key = key_val ^ (1 << (9 - flip_bit_idx))
        perturbed_plain = plain_byte
    else:
        perturbed_key = key_val
        perturbed_plain = plain_byte ^ (1 << (7 - flip_bit_idx))
        
    pert_cipher, pert_trace = sdes_encrypt_byte(perturbed_plain, perturbed_key)
    
    # Helper to count flipped bits between two binary strings
    def count_diffs(s1: str, s2: str) -> int:
        return sum(1 for a, b in zip(s1, s2) if a != b)
    
    # Round 1 comparison
    r1_base = base_trace["round1"]["new_left"] + base_trace["round1"]["right_in"]
    r1_pert = pert_trace["round1"]["new_left"] + pert_trace["round1"]["right_in"]
    r1_flipped = count_diffs(r1_base, r1_pert)
    
    # Swapped comparison
    sw_base = base_trace["swapped"]
    sw_pert = pert_trace["swapped"]
    sw_flipped = count_diffs(sw_base, sw_pert)
    
    # Final pre-output / ciphertext comparison
    final_base = base_trace["ciphertext_bin"]
    final_pert = pert_trace["ciphertext_bin"]
    final_flipped = count_diffs(final_base, final_pert)
    final_avalanche_pct = round((final_flipped / 8.0) * 100.0, 2)
    
    return {
        "flip_target": flip_target,
        "flip_bit_index": flip_bit_idx,
        "baseline": {
            "key_bin": f"{key_val:010b}",
            "plain_byte": plain_byte,
            "plain_bin": f"{plain_byte:08b}",
            "plain_char": chr(plain_byte) if 32 <= plain_byte <= 126 else f"\\x{plain_byte:02x}",
            "ciphertext_byte": base_cipher,
            "ciphertext_bin": final_base,
            "ciphertext_hex": f"0x{base_cipher:02X}"
        },
        "perturbed": {
            "key_bin": f"{perturbed_key:010b}",
            "plain_byte": perturbed_plain,
            "plain_bin": f"{perturbed_plain:08b}",
            "plain_char": chr(perturbed_plain) if 32 <= perturbed_plain <= 126 else f"\\x{perturbed_plain:02x}",
            "ciphertext_byte": pert_cipher,
            "ciphertext_bin": final_pert,
            "ciphertext_hex": f"0x{pert_cipher:02X}"
        },
        "stage_metrics": {
            "round1_flipped_bits": r1_flipped,
            "round1_total_bits": 8,
            "round1_percent": round((r1_flipped / 8.0) * 100.0, 2),
            "swap_flipped_bits": sw_flipped,
            "swap_total_bits": 8,
            "final_flipped_bits": final_flipped,
            "final_total_bits": 8,
            "final_avalanche_percent": final_avalanche_pct
        },
        "avalanche_score_interpretation": (
            "Excellent Diffusion (40% - 60% bits changed, meeting strict avalanche criteria)"
            if 40.0 <= final_avalanche_pct <= 60.0 else
            "Moderate / Asymmetric Diffusion (characteristic of small 2-round educational toy Feistel ciphers)"
        )
    }

def calculate_hill_diffusion(
    plaintext: str,
    matrix: List[List[int]],
    char_index: int = 0
) -> Dict[str, Any]:
    """Measures diffusion in Hill cipher when modifying 1 character in the input plaintext block."""
    validation = validate_hill_key(matrix)
    if not validation["is_valid"]:
        raise ValueError(validation["error"])
        
    clean_p = clean_plaintext(plaintext)
    if not clean_p:
        clean_p = "HELLO"
        
    base_res = hill_encrypt(clean_p, matrix)
    base_cipher = base_res["ciphertext"]
    
    # Perturb char at index
    char_idx = max(0, min(len(clean_p) - 1, char_index))
    original_char = clean_p[char_idx]
    perturbed_char = chr(ord('A') + ((ord(original_char) - ord('A') + 1) % 26))
    
    perturbed_p = clean_p[:char_idx] + perturbed_char + clean_p[char_idx + 1:]
    pert_res = hill_encrypt(perturbed_p, matrix)
    pert_cipher = pert_res["ciphertext"]
    
    diff_count = sum(1 for a, b in zip(base_cipher, pert_cipher) if a != b)
    diff_pct = round((diff_count / max(1, len(base_cipher))) * 100.0, 2)
    
    return {
        "original_plaintext": clean_p,
        "perturbed_plaintext": perturbed_p,
        "perturbed_index": char_idx,
        "original_char": original_char,
        "perturbed_char": perturbed_char,
        "baseline_ciphertext": base_cipher,
        "perturbed_ciphertext": pert_cipher,
        "changed_characters": diff_count,
        "total_characters": len(base_cipher),
        "diffusion_percent": diff_pct,
        "matrix_dimension": validation["dimension"],
        "explanation": f"In a {validation['dimension']}x{validation['dimension']} Hill Cipher, altering 1 character strictly diffuses across all {validation['dimension']} characters of its local block vector."
    }
