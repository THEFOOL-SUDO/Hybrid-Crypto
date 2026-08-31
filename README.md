# Hybrid Cryptography & Steganography System
> **Applied Cryptography Final Project**
> Polygraphic Substitution (Hill Cipher) + Symmetric Block Cipher (Simplified DES) + Spatial Domain Carrier Concealment (LSB Steganography).

---

## 🏛 System Architecture Overview

This project implements a multi-layer defense-in-depth security demonstration that combines classical mathematical substitution, Feistel-based symmetric block encryption, and spatial image steganography into an interactive web laboratory.

```
[ Plaintext Secret (A-Z) ]
            │
            ▼ (1)
[ Hill Cipher (Matrix mod 26) ] ──> Intermediate Letters (Polygraphic Substitution)
            │
            ▼ (2)
[ Simplified DES (S-DES 10-bit) ] ──> 8-bit Block Ciphertext (Hex / Binary Stream)
            │
            ▼ (3)
[ LSB Steganography (64-bit Header) ] ──> Stego Image (Lossless PNG)
```

---

## 🚀 Quick Start Guide

### 1. Start the FastAPI Backend

```bash
# In the project root directory
source venv/bin/activate
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```
API Documentation will be available at: `http://localhost:8000/docs`

### 2. Start the React + Vite Frontend

```bash
cd frontend
npm install
npm run dev
```
The Frontend UI will be available at: `http://localhost:5173`

---

## 🧪 Running Automated Test Suite

```bash
PYTHONPATH=. ./venv/bin/pytest backend/tests/ -v
```
All 14 unit and integration tests verify:
- Hill Cipher 2x2 and 3x3 determinant validation mod 26 and modular matrix inversion.
- S-DES textbook key scheduling ($P_{10}, LS_1, LS_2, P_8$) and Feistel rounds ($IP, EP, S_0, S_1, P_4, SW, IP^{-1}$).
- LSB 64-bit framing (`0x48594252` magic identifier + length prefix) and capacity bounds.
- Full end-to-end 3-layer roundtrip encryption and decryption.

---

## 🔬 Cryptographic Specification

### 1. Hill Cipher ($\mathbb{Z}_{26}$)
- Normalizes input text to uppercase characters $A-Z \in [0, 25]$.
- Pads with `'X'` to match matrix block dimension $n \in \{2, 3\}$.
- Validates that $\gcd(\det(K), 26) = 1$.
- Encryption: $\mathbf{c} = (\mathbf{v} \cdot K) \pmod{26}$.
- Decryption: $\mathbf{v} = (\mathbf{c} \cdot K^{-1}) \pmod{26}$, where $K^{-1} = (\det(K)^{-1} \cdot \text{adj}(K)) \pmod{26}$.

### 2. Simplified DES (S-DES)
- 10-Bit Master Key $\to$ Derives 8-bit subkeys $K_1, K_2$.
- Operates byte-by-byte (ECB mode on ASCII bytes from Hill Cipher).
- Round Function $f_K(L, R) = (L \oplus P_4(S_0(EP(R) \oplus K)_{left} \mathbin{\Vert} S_1(EP(R) \oplus K)_{right})) \mathbin{\Vert} R$.
- Encryption: $IP \to f_{K_1} \to SW \to f_{K_2} \to IP^{-1}$.
- Decryption: $IP \to f_{K_2} \to SW \to f_{K_1} \to IP^{-1}$.

### 3. LSB Steganography
- Embeds into RGB color channels of pixels in row-major order.
- Protocol Frame: `[32-bit Magic Header "HYBR" (0x48594252)]` + `[32-bit Length Prefix]` + `[Ciphertext Bits]`.
- Enforces lossless image preservation (PNG / BMP).

---

## 🎓 Academic Defense & Viva Highlights

| Question | Core Concept |
|---|---|
| **Why combine these layers?** | Defense in depth: Hill breaks single-letter unigram frequencies; S-DES adds non-linear confusion/diffusion; Steganography conceals the communication channel. |
| **Why is Stego not Encryption?** | Steganography provides *concealment* (obscurity); Encryption provides mathematical *confidentiality*. If stego is stripped, pre-encryption prevents message exposure. |
| **Why is S-DES obsolete?** | $2^{10} = 1024$ keys can be brute-forced in $<1$ ms by any modern processor. |
| **Why does JPEG break LSB?** | JPEG lossy Discrete Cosine Transform (DCT) quantization modifies pixel values, destroying the lowest bit planes. |
