import math
from typing import List, Tuple, Dict, Any, Optional

def egcd(a: int, b: int) -> Tuple[int, int, int]:
    """Extended Euclidean Algorithm: returns (g, x, y) such that a*x + b*y = g = gcd(a, b)."""
    if a == 0:
        return b, 0, 1
    g, x1, y1 = egcd(b % a, a)
    x = y1 - (b // a) * x1
    y = x1
    return g, x, y

def mod_inverse(a: int, m: int = 26) -> Optional[int]:
    """Computes modular multiplicative inverse of a modulo m."""
    a = a % m
    g, x, _ = egcd(a, m)
    if g != 1:
        return None  # Modular inverse does not exist
    return (x % m + m) % m

def matrix_determinant(matrix: List[List[int]]) -> int:
    """Computes the determinant of a 2x2 or 3x3 matrix."""
    n = len(matrix)
    if n == 2:
        return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0]
    elif n == 3:
        a, b, c = matrix[0]
        d, e, f = matrix[1]
        g, h, i = matrix[2]
        return (
            a * (e * i - f * h) -
            b * (d * i - f * g) +
            c * (d * h - e * g)
        )
    else:
        raise ValueError("Only 2x2 and 3x3 matrices are supported.")

def matrix_adjugate(matrix: List[List[int]]) -> List[List[int]]:
    """Computes the adjugate (classical adjoint) matrix for 2x2 or 3x3 (transpose of cofactor matrix)."""
    n = len(matrix)
    if n == 2:
        # For [[a, b], [c, d]], adj is [[d, -b], [-c, a]]
        return [
            [matrix[1][1], -matrix[0][1]],
            [-matrix[1][0], matrix[0][0]]
        ]
    elif n == 3:
        m = matrix
        # Cofactor elements C_ij
        c00 =  (m[1][1]*m[2][2] - m[1][2]*m[2][1])
        c01 = -(m[1][0]*m[2][2] - m[1][2]*m[2][0])
        c02 =  (m[1][0]*m[2][1] - m[1][1]*m[2][0])
        
        c10 = -(m[0][1]*m[2][2] - m[0][2]*m[2][1])
        c11 =  (m[0][0]*m[2][2] - m[0][2]*m[2][0])
        c12 = -(m[0][0]*m[2][1] - m[0][1]*m[2][0])
        
        c20 =  (m[0][1]*m[1][2] - m[0][2]*m[1][1])
        c21 = -(m[0][0]*m[1][2] - m[0][2]*m[1][0])
        c22 =  (m[0][0]*m[1][1] - m[0][1]*m[1][0])
        
        # Adjugate is the transpose of the cofactor matrix
        adj = [
            [c00, c10, c20],
            [c01, c11, c21],
            [c02, c12, c22]
        ]
        return adj
    else:
        raise ValueError("Only 2x2 and 3x3 matrices are supported.")

def matrix_mod_inverse(matrix: List[List[int]], m: int = 26) -> Optional[List[List[int]]]:
    """Computes inverse matrix modulo m if invertible."""
    det = matrix_determinant(matrix)
    det_mod = det % m
    det_inv = mod_inverse(det_mod, m)
    if det_inv is None:
        return None
    
    adj = matrix_adjugate(matrix)
    n = len(matrix)
    inv_mat = [[(adj[r][c] * det_inv) % m for c in range(n)] for r in range(n)]
    return inv_mat

def validate_hill_key(matrix: List[List[int]], m: int = 26) -> Dict[str, Any]:
    """Validates if a key matrix is valid and invertible modulo m."""
    n = len(matrix)
    if n not in [2, 3] or any(len(row) != n for row in matrix):
        return {
            "is_valid": False,
            "error": f"Matrix must be square with dimension 2 or 3.",
            "dimension": n,
            "det": None,
            "det_mod": None,
            "det_inv": None,
            "inv_matrix": None
        }
    
    norm_matrix = [[int(elem) % m for elem in row] for row in matrix]
    det = matrix_determinant(norm_matrix)
    det_mod = det % m
    g = math.gcd(det_mod, m)
    det_inv = mod_inverse(det_mod, m)
    
    if det_mod == 0 or g != 1 or det_inv is None:
        return {
            "is_valid": False,
            "error": f"Matrix is not invertible mod {m}. Determinant is {det} (mod {m} = {det_mod}), which is not coprime with {m} (gcd={g}).",
            "dimension": n,
            "det": det,
            "det_mod": det_mod,
            "det_inv": None,
            "inv_matrix": None
        }
    
    inv_mat = matrix_mod_inverse(norm_matrix, m)
    return {
        "is_valid": True,
        "error": None,
        "dimension": n,
        "det": det,
        "det_mod": det_mod,
        "det_inv": det_inv,
        "normalized_matrix": norm_matrix,
        "inv_matrix": inv_mat
    }

def keyphrase_to_matrix(phrase: str, dimension: int = 2) -> List[List[int]]:
    """Converts a keyphrase of length dim*dim into a matrix."""
    clean = "".join([c.upper() for c in phrase if c.isalpha()])
    needed = dimension * dimension
    if len(clean) < needed:
        clean = (clean + "ABCDEFGHIJKLMNOPQRSTUVWXYZ")[:needed]
    else:
        clean = clean[:needed]
    
    matrix = []
    for r in range(dimension):
        row = [ord(clean[r * dimension + c]) - ord('A') for c in range(dimension)]
        matrix.append(row)
    return matrix

def clean_plaintext(text: str) -> str:
    """Extracts only uppercase letters A-Z."""
    return "".join([c.upper() for c in text if c.isalpha()])

def pad_plaintext(text: str, dimension: int, pad_char: str = 'X') -> Tuple[str, int]:
    """Pads text to a multiple of dimension."""
    clean = clean_plaintext(text)
    if not clean:
        clean = pad_char * dimension
    rem = len(clean) % dimension
    pad_count = (dimension - rem) % dimension
    padded = clean + (pad_char * pad_count)
    return padded, pad_count

def hill_encrypt(plaintext: str, matrix: List[List[int]]) -> Dict[str, Any]:
    """Encrypts plaintext using Hill Cipher with full execution trace."""
    validation = validate_hill_key(matrix)
    if not validation["is_valid"]:
        raise ValueError(validation["error"])
    
    n = validation["dimension"]
    norm_mat = validation["normalized_matrix"]
    padded_text, pad_count = pad_plaintext(plaintext, n)
    
    ciphertext_chars = []
    traces = []
    
    for i in range(0, len(padded_text), n):
        block_chars = padded_text[i:i+n]
        vector = [ord(c) - ord('A') for c in block_chars]
        
        out_vector = [0] * n
        calculations = []
        for col in range(n):
            val = sum(vector[row] * norm_mat[row][col] for row in range(n))
            val_mod = val % 26
            out_vector[col] = val_mod
            step_calc = " + ".join([f"({vector[r]}*{norm_mat[r][col]})" for r in range(n)])
            calculations.append(f"C[{col}] = ({step_calc}) = {val} ≡ {val_mod} ('{chr(ord('A') + val_mod)}')")
        
        out_chars = "".join([chr(ord('A') + val) for val in out_vector])
        ciphertext_chars.append(out_chars)
        
        traces.append({
            "block_index": i // n,
            "input_chars": block_chars,
            "input_vector": vector,
            "calculation_steps": calculations,
            "output_vector": out_vector,
            "output_chars": out_chars
        })
    
    ciphertext = "".join(ciphertext_chars)
    return {
        "plaintext_clean": clean_plaintext(plaintext),
        "plaintext_padded": padded_text,
        "pad_count": pad_count,
        "dimension": n,
        "key_matrix": norm_mat,
        "ciphertext": ciphertext,
        "traces": traces
    }

def hill_decrypt(ciphertext: str, matrix: List[List[int]]) -> Dict[str, Any]:
    """Decrypts ciphertext using inverse Hill Cipher matrix mod 26."""
    validation = validate_hill_key(matrix)
    if not validation["is_valid"]:
        raise ValueError(validation["error"])
    
    n = validation["dimension"]
    inv_mat = validation["inv_matrix"]
    clean_cipher = clean_plaintext(ciphertext)
    
    if len(clean_cipher) % n != 0:
        raise ValueError(f"Ciphertext length ({len(clean_cipher)}) must be a multiple of matrix dimension ({n}).")
    
    plaintext_chars = []
    traces = []
    
    for i in range(0, len(clean_cipher), n):
        block_chars = clean_cipher[i:i+n]
        vector = [ord(c) - ord('A') for c in block_chars]
        
        out_vector = [0] * n
        calculations = []
        for col in range(n):
            val = sum(vector[row] * inv_mat[row][col] for row in range(n))
            val_mod = val % 26
            out_vector[col] = val_mod
            step_calc = " + ".join([f"({vector[r]}*{inv_mat[r][col]})" for r in range(n)])
            calculations.append(f"P[{col}] = ({step_calc}) = {val} ≡ {val_mod} ('{chr(ord('A') + val_mod)}')")
        
        out_chars = "".join([chr(ord('A') + val) for val in out_vector])
        plaintext_chars.append(out_chars)
        
        traces.append({
            "block_index": i // n,
            "input_chars": block_chars,
            "input_vector": vector,
            "calculation_steps": calculations,
            "output_vector": out_vector,
            "output_chars": out_chars
        })
    
    recovered_plaintext = "".join(plaintext_chars)
    return {
        "ciphertext": clean_cipher,
        "dimension": n,
        "key_matrix": validation["normalized_matrix"],
        "inv_matrix": inv_mat,
        "plaintext": recovered_plaintext,
        "traces": traces
    }

def generate_coprime_matrix(dimension: int = 2) -> Dict[str, Any]:
    """Generates a guaranteed invertible matrix modulo 26 with determinant coprime to 26."""
    import random
    if dimension not in (2, 3):
        dimension = 2
        
    for _ in range(1000):
        mat = [[random.randint(0, 25) for _ in range(dimension)] for _ in range(dimension)]
        val = validate_hill_key(mat, 26)
        if val["is_valid"]:
            return {
                "dimension": dimension,
                "matrix": val["normalized_matrix"],
                "det_mod": val["det_mod"],
                "det_inv": val["det_inv"],
                "inv_matrix": val["inv_matrix"]
            }
            
    # Fallback to standard verified matrices
    if dimension == 3:
        fallback = [[6, 24, 1], [13, 16, 10], [20, 17, 15]]
    else:
        fallback = [[9, 4], [5, 7]]
    val = validate_hill_key(fallback, 26)
    return {
        "dimension": dimension,
        "matrix": fallback,
        "det_mod": val["det_mod"],
        "det_inv": val["det_inv"],
        "inv_matrix": val["inv_matrix"]
    }

