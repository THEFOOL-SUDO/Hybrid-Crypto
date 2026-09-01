const RAW_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '/api';
const BASE_URL = RAW_URL.endsWith('/') ? RAW_URL.slice(0, -1) : RAW_URL;

export const api = {
  // Health
  checkHealth: async () => {
    const res = await fetch(`${BASE_URL}/health`);
    return res.json();
  },

  // Hill Cipher
  validateHillMatrix: async (matrix) => {
    const res = await fetch(`${BASE_URL}/crypto/hill/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ matrix }),
    });
    return res.json();
  },

  generateHillFromKeyphrase: async (phrase, dimension = 2) => {
    const res = await fetch(`${BASE_URL}/crypto/hill/keyphrase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phrase, dimension }),
    });
    return res.json();
  },

  generateCoprimeMatrix: async (dimension = 2) => {
    const res = await fetch(`${BASE_URL}/crypto/hill/generate-coprime`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dimension }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Matrix Generation Failed');
    }
    return res.json();
  },

  encryptHill: async (plaintext, matrix) => {
    const res = await fetch(`${BASE_URL}/crypto/hill/encrypt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plaintext, matrix }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Hill Encryption Failed');
    }
    return res.json();
  },

  decryptHill: async (ciphertext, matrix) => {
    const res = await fetch(`${BASE_URL}/crypto/hill/decrypt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ciphertext, matrix }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Hill Decryption Failed');
    }
    return res.json();
  },

  // S-DES
  encryptSDES: async (text, key) => {
    const res = await fetch(`${BASE_URL}/crypto/sdes/encrypt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, key }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'S-DES Encryption Failed');
    }
    return res.json();
  },

  decryptSDES: async (ciphertext_hex, key) => {
    const res = await fetch(`${BASE_URL}/crypto/sdes/decrypt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ciphertext_hex, key }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'S-DES Decryption Failed');
    }
    return res.json();
  },

  getSDESKeySchedule: async (key) => {
    const res = await fetch(`${BASE_URL}/crypto/sdes/key-schedule/${key}`);
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Invalid S-DES Key');
    }
    return res.json();
  },

  // Steganography
  getCapacity: async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    const res = await fetch(`${BASE_URL}/stego/capacity`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Could not calculate image capacity');
    return res.json();
  },

  getBitplane: async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    const res = await fetch(`${BASE_URL}/stego/bitplane`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Could not generate bitplane');
    return res.json();
  },

  embedLSB: async (payload_bits, imageFile) => {
    const formData = new FormData();
    formData.append('payload_bits', payload_bits);
    formData.append('image', imageFile);
    const res = await fetch(`${BASE_URL}/stego/embed`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Steganography Embedding Failed');
    }
    return res.json();
  },

  extractLSB: async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    const res = await fetch(`${BASE_URL}/stego/extract`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Steganography Extraction Failed');
    }
    return res.json();
  },

  getStegoMetrics: async (coverImageFile, stegoImageFile) => {
    const formData = new FormData();
    formData.append('cover_image', coverImageFile);
    formData.append('stego_image', stegoImageFile);
    const res = await fetch(`${BASE_URL}/stego/metrics`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to calculate steganography metrics');
    }
    return res.json();
  },

  // Academic Attacks & Cryptanalysis
  crackSDESBruteForce: async (known_plain_byte, target_cipher_byte) => {
    const res = await fetch(`${BASE_URL}/crypto/attacks/sdes-bruteforce`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ known_plain_byte, target_cipher_byte }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Attack Failed');
    }
    return res.json();
  },

  crackHillKnownPlaintext: async (known_plaintext, known_ciphertext, dimension = 2) => {
    const res = await fetch(`${BASE_URL}/crypto/attacks/hill-known-plaintext`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ known_plaintext, known_ciphertext, dimension }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Hill Attack Failed');
    }
    return res.json();
  },

  calculateEntropy: async (text) => {
    const res = await fetch(`${BASE_URL}/crypto/analysis/entropy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Entropy Calculation Failed');
    }
    return res.json();
  },

  calculateFrequency: async (text) => {
    const res = await fetch(`${BASE_URL}/crypto/analysis/frequency`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Frequency Analysis Failed');
    }
    return res.json();
  },

  testAvalanche: async (key, plaintext_byte = 65, flip_bit_index = 0, flip_target = 'key') => {
    const res = await fetch(`${BASE_URL}/crypto/analysis/avalanche`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, plaintext_byte, flip_bit_index, flip_target }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Avalanche Test Failed');
    }
    return res.json();
  },

  testHillDiffusion: async (plaintext, matrix, char_index = 0) => {
    const res = await fetch(`${BASE_URL}/crypto/analysis/hill-diffusion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plaintext, matrix, char_index }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Hill Diffusion Test Failed');
    }
    return res.json();
  },

  // Hybrid Pipeline
  pipelineEncrypt: async (plaintext, matrix, sdes_key, imageFile) => {
    const formData = new FormData();
    formData.append('plaintext', plaintext);
    formData.append('hill_matrix', JSON.stringify(matrix));
    formData.append('sdes_key', sdes_key);
    formData.append('image', imageFile);

    const res = await fetch(`${BASE_URL}/pipeline/encrypt`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Pipeline Encryption Failed');
    }
    return res.json();
  },

  pipelineDecrypt: async (matrix, sdes_key, imageFile) => {
    const formData = new FormData();
    formData.append('hill_matrix', JSON.stringify(matrix));
    formData.append('sdes_key', sdes_key);
    formData.append('image', imageFile);

    const res = await fetch(`${BASE_URL}/pipeline/decrypt`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Pipeline Decryption Failed');
    }
    return res.json();
  },
};
