import io
import json
from typing import List, Optional, Union, Dict, Any
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel, Field
from PIL import Image

try:
    from .crypto.hill import (
        validate_hill_key,
        hill_encrypt,
        hill_decrypt,
        keyphrase_to_matrix,
        generate_coprime_matrix
    )
    from .crypto.sdes import (
        parse_sdes_key,
        sdes_encrypt_text,
        sdes_decrypt_bytes,
        generate_subkeys,
        sdes_encrypt_byte,
        sdes_decrypt_byte,
        sanitize_hex_string
    )
    from .crypto.attacks import (
        sdes_bruteforce_crack,
        hill_known_plaintext_attack
    )
    from .crypto.analysis import (
        calculate_shannon_entropy,
        analyze_frequency_distribution,
        calculate_sdes_avalanche,
        calculate_hill_diffusion
    )
    from .stego.lsb import (
        calculate_capacity,
        embed_lsb,
        extract_lsb,
        generate_bitplane_image,
        image_to_base64,
        calculate_image_metrics
    )
    from .pipeline.hybrid import (
        execute_hybrid_encrypt,
        execute_hybrid_decrypt
    )
except (ImportError, ValueError):
    from crypto.hill import (
        validate_hill_key,
        hill_encrypt,
        hill_decrypt,
        keyphrase_to_matrix,
        generate_coprime_matrix
    )
    from crypto.sdes import (
        parse_sdes_key,
        sdes_encrypt_text,
        sdes_decrypt_bytes,
        generate_subkeys,
        sdes_encrypt_byte,
        sdes_decrypt_byte,
        sanitize_hex_string
    )
    from crypto.attacks import (
        sdes_bruteforce_crack,
        hill_known_plaintext_attack
    )
    from crypto.analysis import (
        calculate_shannon_entropy,
        analyze_frequency_distribution,
        calculate_sdes_avalanche,
        calculate_hill_diffusion
    )
    from stego.lsb import (
        calculate_capacity,
        embed_lsb,
        extract_lsb,
        generate_bitplane_image,
        image_to_base64,
        calculate_image_metrics
    )
    from pipeline.hybrid import (
        execute_hybrid_encrypt,
        execute_hybrid_decrypt
    )

app = FastAPI(
    title="Hybrid Cryptography & Steganography Lab API",
    description="Backend for Hill Cipher + S-DES + LSB Steganography Hybrid Pipeline, Diagnostic Decryption, and Academic Analysis Suite",
    version="2.0.0"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Pydantic Schemas ---
class HillValidateRequest(BaseModel):
    matrix: List[List[int]]

class HillEncryptRequest(BaseModel):
    plaintext: str
    matrix: List[List[int]]

class HillDecryptRequest(BaseModel):
    ciphertext: str
    matrix: List[List[int]]

class HillKeyphraseRequest(BaseModel):
    phrase: str
    dimension: int = 2

class HillCoprimeRequest(BaseModel):
    dimension: int = 2

class SDESEncryptRequest(BaseModel):
    text: str
    key: str

class SDESDecryptRequest(BaseModel):
    ciphertext_hex: Optional[str] = None
    ciphertext_bytes: Optional[List[int]] = None
    key: str

class SDESBruteForceRequest(BaseModel):
    known_plain_byte: int
    target_cipher_byte: int

class HillAttackRequest(BaseModel):
    known_plaintext: str
    known_ciphertext: str
    dimension: int = 2

class EntropyAnalysisRequest(BaseModel):
    text: str

class FrequencyAnalysisRequest(BaseModel):
    text: str

class SDESAvalancheRequest(BaseModel):
    key: str = "1010000010"
    plaintext_byte: int = 65
    flip_bit_index: int = 0
    flip_target: str = "key"

class HillDiffusionRequest(BaseModel):
    plaintext: str = "ATTACK AT DAWN"
    matrix: List[List[int]] = [[9, 4], [5, 7]]
    char_index: int = 0

@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "system": "Hybrid Cryptography & Steganography Lab API",
        "version": "2.0.0",
        "modules": ["Hill Cipher", "S-DES (10-bit)", "LSB Stego (PNG)", "Cryptanalysis", "Quality Metrics"]
    }

# --- HILL CIPHER ENDPOINTS ---

@app.post("/api/crypto/hill/validate")
def api_hill_validate(req: HillValidateRequest):
    return validate_hill_key(req.matrix)

@app.post("/api/crypto/hill/keyphrase")
def api_hill_keyphrase(req: HillKeyphraseRequest):
    matrix = keyphrase_to_matrix(req.phrase, req.dimension)
    validation = validate_hill_key(matrix)
    return {"matrix": matrix, "validation": validation}

@app.post("/api/crypto/hill/generate-coprime")
def api_hill_generate_coprime(req: HillCoprimeRequest):
    try:
        return generate_coprime_matrix(req.dimension)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/crypto/hill/encrypt")
def api_hill_encrypt(req: HillEncryptRequest):
    try:
        return hill_encrypt(req.plaintext, req.matrix)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/crypto/hill/decrypt")
def api_hill_decrypt(req: HillDecryptRequest):
    try:
        return hill_decrypt(req.ciphertext, req.matrix)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- S-DES ENDPOINTS ---

@app.post("/api/crypto/sdes/encrypt")
def api_sdes_encrypt(req: SDESEncryptRequest):
    try:
        return sdes_encrypt_text(req.text, req.key)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/crypto/sdes/decrypt")
def api_sdes_decrypt(req: SDESDecryptRequest):
    try:
        if req.ciphertext_bytes is not None:
            bytes_to_dec = req.ciphertext_bytes
        elif req.ciphertext_hex is not None:
            bytes_to_dec = sanitize_hex_string(req.ciphertext_hex)
        else:
            raise ValueError("Either ciphertext_hex or ciphertext_bytes must be provided.")
            
        return sdes_decrypt_bytes(bytes_to_dec, req.key)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/crypto/sdes/key-schedule/{key_str}")
def api_sdes_keyschedule(key_str: str):
    try:
        key_10bit = parse_sdes_key(key_str)
        k1, k2, trace = generate_subkeys(key_10bit)
        return {
            "key_10bit": key_10bit,
            "k1": k1,
            "k2": k2,
            "trace": trace
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- CRYPTANALYSIS & ENTROPY ENDPOINTS ---

@app.post("/api/crypto/analysis/entropy")
def api_crypto_entropy(req: EntropyAnalysisRequest):
    try:
        return calculate_shannon_entropy(req.text)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/crypto/analysis/frequency")
def api_crypto_frequency(req: FrequencyAnalysisRequest):
    try:
        return analyze_frequency_distribution(req.text)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/crypto/analysis/avalanche")
def api_crypto_avalanche(req: SDESAvalancheRequest):
    try:
        return calculate_sdes_avalanche(
            key_input=req.key,
            plaintext_byte=req.plaintext_byte,
            flip_bit_idx=req.flip_bit_index,
            flip_target=req.flip_target
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/crypto/analysis/hill-diffusion")
def api_crypto_hill_diffusion(req: HillDiffusionRequest):
    try:
        return calculate_hill_diffusion(
            plaintext=req.plaintext,
            matrix=req.matrix,
            char_index=req.char_index
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- STEGANOGRAPHY & QUALITY METRICS ENDPOINTS ---

@app.post("/api/stego/capacity")
async def api_stego_capacity(image: UploadFile = File(...)):
    try:
        contents = await image.read()
        pil_img = Image.open(io.BytesIO(contents))
        return calculate_capacity(pil_img)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Image processing error: {str(e)}")

@app.post("/api/stego/bitplane")
async def api_stego_bitplane(image: UploadFile = File(...)):
    try:
        contents = await image.read()
        pil_img = Image.open(io.BytesIO(contents))
        _, b64 = generate_bitplane_image(pil_img)
        return {"bitplane_b64": b64}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error generating bitplane: {str(e)}")

@app.post("/api/stego/embed")
async def api_stego_embed(
    payload_bits: str = Form(...),
    image: UploadFile = File(...)
):
    try:
        contents = await image.read()
        pil_img = Image.open(io.BytesIO(contents))
        stego_img, stats = embed_lsb(pil_img, payload_bits)
        stego_b64 = image_to_base64(stego_img, "PNG")
        metrics = calculate_image_metrics(pil_img, stego_img)
        return {
            "stats": stats,
            "metrics": metrics,
            "stego_image_b64": stego_b64
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/stego/extract")
async def api_stego_extract(image: UploadFile = File(...)):
    try:
        contents = await image.read()
        pil_img = Image.open(io.BytesIO(contents))
        result = extract_lsb(pil_img)
        if not result["is_valid_stego"]:
            raise HTTPException(status_code=400, detail=result["error"])
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/stego/metrics")
async def api_stego_metrics(
    cover_image: UploadFile = File(...),
    stego_image: UploadFile = File(...)
):
    try:
        c_bytes = await cover_image.read()
        s_bytes = await stego_image.read()
        cover_pil = Image.open(io.BytesIO(c_bytes))
        stego_pil = Image.open(io.BytesIO(s_bytes))
        return calculate_image_metrics(cover_pil, stego_pil)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Metrics calculation error: {str(e)}")

# --- ACADEMIC & ATTACK SIMULATOR ENDPOINTS ---

@app.post("/api/crypto/attacks/sdes-bruteforce")
def api_attack_sdes(req: SDESBruteForceRequest):
    try:
        return sdes_bruteforce_crack(req.known_plain_byte, req.target_cipher_byte)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/crypto/attacks/hill-known-plaintext")
def api_attack_hill(req: HillAttackRequest):
    try:
        result = hill_known_plaintext_attack(req.known_plaintext, req.known_ciphertext, req.dimension)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- HYBRID PIPELINE ENDPOINTS ---

@app.post("/api/pipeline/encrypt")
async def api_pipeline_encrypt(
    plaintext: str = Form(...),
    hill_matrix: str = Form(...),
    sdes_key: str = Form(...),
    image: UploadFile = File(...)
):
    try:
        try:
            parsed_matrix = json.loads(hill_matrix)
        except Exception:
            raise ValueError("hill_matrix must be a valid JSON 2D array, e.g. [[9,4],[5,7]]")
            
        img_bytes = await image.read()
        pil_img = Image.open(io.BytesIO(img_bytes))
        
        result = execute_hybrid_encrypt(
            plaintext=plaintext,
            hill_matrix=parsed_matrix,
            sdes_key=sdes_key,
            cover_image=pil_img
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/pipeline/decrypt")
async def api_pipeline_decrypt(
    hill_matrix: str = Form(...),
    sdes_key: str = Form(...),
    image: UploadFile = File(...)
):
    try:
        try:
            parsed_matrix = json.loads(hill_matrix)
        except Exception:
            raise ValueError("hill_matrix must be a valid JSON 2D array, e.g. [[9,4],[5,7]]")
            
        img_bytes = await image.read()
        pil_img = Image.open(io.BytesIO(img_bytes))
        
        result = execute_hybrid_decrypt(
            stego_image=pil_img,
            hill_matrix=parsed_matrix,
            sdes_key=sdes_key
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
