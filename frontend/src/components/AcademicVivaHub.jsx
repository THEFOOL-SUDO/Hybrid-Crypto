import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, ShieldAlert, Cpu, Zap, Key, CheckCircle, ChevronDown, ChevronUp, Terminal, Flame, Info } from 'lucide-react';
import { api } from '../services/api';

const VIVA_QUESTIONS = [
  {
    q: "1. Why combine Hill Cipher, S-DES, and Steganography? What does each layer provide?",
    a: "This hybrid architecture is a defense-in-depth pedagogical model: (1) Hill Cipher provides polygraphic substitution, obscuring unigram letter frequency distributions; (2) S-DES introduces non-linear confusion (via S-Boxes) and bit diffusion (via Feistel permutations); (3) LSB Steganography conceals the transmission itself in an innocuous carrier image. Cryptography protects the data content; Steganography protects communication existence."
  },
  {
    q: "2. Why is Steganography NOT equivalent to Encryption?",
    a: "Encryption ensures Confidentiality: unauthorized parties can detect the ciphertext but cannot decipher it without the key. Steganography provides Concealment/Obscurity: it hides the very presence of a message. If a steganographic carrier is discovered, the raw payload is vulnerable unless it is pre-encrypted. Steganography violates Kerckhoffs's principle if security relies solely on the adversary not knowing the embedding algorithm."
  },
  {
    q: "3. What are the strict mathematical conditions for a Hill Cipher key matrix to be valid?",
    a: "For an n×n matrix K modulo 26, K is invertible if and only if: (1) det(K) ≠ 0 mod 26, and (2) gcd(det(K) mod 26, 26) = 1 (coprime to 26). Because 26 = 2 × 13, det(K) must not be divisible by 2 or 13. The inverse is computed as K⁻¹ = (det(K)⁻¹ · adj(K)) mod 26, where det(K)⁻¹ is found via the Extended Euclidean Algorithm."
  },
  {
    q: "4. Why is S-DES completely insecure in modern computing environments?",
    a: "S-DES has an extremely tiny key space of 10 bits (2¹⁰ = 1,024 keys) and an 8-bit block size. Modern CPUs can exhaustively test all 1,024 keys in under 1 millisecond. Furthermore, 8-bit blocks in ECB mode are vulnerable to block-frequency analysis. It was designed by Edward Schaefer solely for classroom instruction to teach DES principles."
  },
  {
    q: "5. How does a Known-Plaintext Attack (KPA) break the Hill Cipher?",
    a: "Hill cipher is completely linear: C = P · K (mod 26). If an adversary intercepts n known plaintext blocks (P matrix) and their corresponding ciphertexts (C matrix), they simply compute the modular matrix inverse P⁻¹ mod 26 and solve for K: K = P⁻¹ · C (mod 26). No brute-force search is required."
  },
  {
    q: "6. What happens if a Stego image is converted or saved as a JPEG?",
    a: "The hidden payload will be destroyed. JPEG uses lossy Discrete Cosine Transform (DCT) compression and quantization, which discards high-frequency details and modifies pixel values by several units, utterly corrupting the Least Significant Bits (LSBs). LSB steganography requires lossless formats like PNG or BMP."
  },
  {
    q: "7. Why are S-DES subkeys applied in reverse order (K2 then K1) during decryption?",
    a: "Because S-DES uses a Feistel network architecture. In Feistel ciphers, encryption and decryption use the exact same algorithm hardware/code structure; swapping the subkey schedule (Round 1 uses K2, Round 2 uses K1) mathematically reverses the XOR and permutation stages without requiring inverse S-Boxes."
  },
  {
    q: "8. What is the role of the 64-bit Magic Framing Header in our steganography design?",
    a: "The 32-bit Magic Identifier ('HYBR' = 0x48594252) allows the receiver to instantly verify whether the carrier contains a valid hybrid payload. The subsequent 32-bit Length Prefix specifies the exact bit count to extract, eliminating false extractions and preventing reliance on arbitrary delimiters."
  }
];

export default function AcademicVivaHub() {
  const [activeVivaIdx, setActiveVivaIdx] = useState(0);

  // S-DES Brute Force Attack state
  const [plainByte, setPlainByte] = useState(65); // 'A'
  const [cipherByte, setCipherByte] = useState(215);
  const [sdesAttackRes, setSdesAttackRes] = useState(null);
  const [sdesLoading, setSdesLoading] = useState(false);

  // Hill Attack state
  const [hillP, setHillP] = useState('HELP');
  const [hillC, setHillC] = useState('HIAT');
  const [hillAttackRes, setHillAttackRes] = useState(null);
  const [hillLoading, setHillLoading] = useState(false);

  const handleRunSDESCrack = async () => {
    setSdesLoading(true);
    try {
      const data = await api.crackSDESBruteForce(plainByte, cipherByte);
      setSdesAttackRes(data);
    } catch (e) {
      console.error(e);
    } finally {
      setSdesLoading(false);
    }
  };

  const handleRunHillAttack = async () => {
    setHillLoading(true);
    try {
      const data = await api.crackHillKnownPlaintext(hillP, hillC, 2);
      setHillAttackRes(data);
    } catch (e) {
      console.error(e);
    } finally {
      setHillLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, type: 'spring', stiffness: 220, damping: 20 }}
        className="rounded-3xl bg-gradient-to-r from-[#060c1d] via-[#09142e] to-[#141208] border border-amber-500/30 p-6 md:p-8 space-y-2 shadow-2xl shadow-amber-500/5"
      >
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-950/70 border border-amber-500/40 text-amber-300 text-xs font-semibold">
          <BookOpen className="w-3.5 h-3.5 text-amber-400" />
          <span>Evaluation & Defense Preparation</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white font-['Cinzel',sans-serif]">
          Academic Viva Defense & Cryptanalysis Hub
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          Explore formal cryptanalytic attack demonstrations, examine theoretical security limitations, and master top evaluation questions with model answers.
        </p>
      </motion.div>

      {/* Interactive Attack Demonstrations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* 1. S-DES 1024-Key Brute Force Cracker */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-4"
        >
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-rose-950/80 border border-rose-800 text-rose-400">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-slate-200">S-DES 1024-Key Brute Force Simulator</h3>
              <p className="text-xs text-slate-400">Exhausts all 2¹⁰ = 1,024 keys in real-time</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div>
              <label className="text-slate-400 block mb-1">Known Plain Byte (0-255):</label>
              <input
                type="number"
                min="0"
                max="255"
                value={plainByte}
                onChange={(e) => setPlainByte(parseInt(e.target.value) || 0)}
                className="w-full p-2 bg-[#050b18] rounded-lg border border-amber-500/30 text-amber-300"
              />
              <span className="text-[10px] text-slate-500">Char: '{String.fromCharCode(plainByte)}' (0b{plainByte.toString(2).padStart(8, '0')})</span>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Target Cipher Byte (0-255):</label>
              <input
                type="number"
                min="0"
                max="255"
                value={cipherByte}
                onChange={(e) => setCipherByte(parseInt(e.target.value) || 0)}
                className="w-full p-2 bg-[#050b18] rounded-lg border border-amber-500/30 text-yellow-300"
              />
              <span className="text-[10px] text-slate-500">Hex: 0x{cipherByte.toString(16).toUpperCase()}</span>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleRunSDESCrack}
            disabled={sdesLoading}
            className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            <Zap className="w-4 h-4 fill-current" />
            <span>{sdesLoading ? 'Cracking 1,024 Keys...' : 'Execute Brute Force Attack'}</span>
          </motion.button>

          {sdesAttackRes && (
            <div className="p-3.5 rounded-xl bg-[#050b18]/90 border border-rose-900/50 space-y-2 text-xs font-mono">
              <div className="flex justify-between border-b border-slate-800 pb-1.5 text-slate-300">
                <span>Total Keys Tested: <strong className="text-rose-400">{sdesAttackRes.total_keys_tested}</strong></span>
                <span>Matches Found: <strong className="text-amber-400">{sdesAttackRes.matches_found}</strong></span>
              </div>
              <div className="space-y-1">
                <span className="text-[11px] text-slate-400 block">Candidate Matching 10-Bit Keys:</span>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                  {sdesAttackRes.candidate_keys.map((k, idx) => (
                    <span key={idx} className="bg-[#081024] px-2 py-0.5 rounded text-amber-300 border border-amber-500/30 text-[11px]">
                      {k.key_binary} (dec: {k.key_decimal})
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* 2. Hill Cipher Known-Plaintext Attack */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-4"
        >
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-amber-950/80 border border-amber-500/40 text-amber-400">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-slate-200">Hill Cipher Known-Plaintext Attack (KPA)</h3>
              <p className="text-xs text-slate-400">Solves linear matrix system: K = P⁻¹ · C (mod 26)</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div>
              <label className="text-slate-400 block mb-1">Known Plaintext (4 chars for 2x2):</label>
              <input
                type="text"
                maxLength={4}
                value={hillP}
                onChange={(e) => setHillP(e.target.value.toUpperCase())}
                className="w-full p-2 bg-[#050b18] rounded-lg border border-amber-500/30 text-amber-300 font-bold"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Known Ciphertext (4 chars):</label>
              <input
                type="text"
                maxLength={4}
                value={hillC}
                onChange={(e) => setHillC(e.target.value.toUpperCase())}
                className="w-full p-2 bg-[#050b18] rounded-lg border border-amber-500/30 text-yellow-300 font-bold"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleRunHillAttack}
            disabled={hillLoading}
            className="w-full py-2.5 gold-btn text-xs rounded-xl shadow-lg transition flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            <Zap className="w-4 h-4 fill-current" />
            <span>{hillLoading ? 'Inverting Linear System...' : 'Recover Secret Matrix K'}</span>
          </motion.button>

          {hillAttackRes && (
            <div className="p-3.5 rounded-xl bg-[#050b18]/90 border border-amber-500/30 space-y-2 text-xs font-mono">
              {hillAttackRes.success ? (
                <div className="space-y-2">
                  <span className="text-amber-400 font-bold block">✓ Matrix K Recovered Successfully!</span>
                  <div className="bg-[#081024] p-2 rounded border border-amber-500/20 text-amber-300">
                    <div>P Matrix: {JSON.stringify(hillAttackRes.plain_matrix)}</div>
                    <div>C Matrix: {JSON.stringify(hillAttackRes.cipher_matrix)}</div>
                    <div className="mt-1 font-bold text-amber-200">
                      Recovered K: {JSON.stringify(hillAttackRes.recovered_key_matrix)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-rose-400">
                  Attack Failed: {hillAttackRes.error}
                </div>
              )}
            </div>
          )}
        </motion.div>

      </div>

      {/* Viva Question & Answer Interactive Accordion */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Info className="w-4 h-4 text-amber-400" />
          <h2 className="text-base font-bold text-white font-['Cinzel',sans-serif]">
            Top Academic Viva & Defense Questions (with Model Answers)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {VIVA_QUESTIONS.map((item, idx) => {
            const isSelected = activeVivaIdx === idx;
            return (
              <motion.div
                key={idx}
                className={`glass-panel p-5 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-amber-500/80 bg-[#081024] shadow-lg shadow-amber-500/10'
                    : 'border-amber-500/20 hover:border-amber-500/40 bg-[#050b18]/70'
                }`}
                onClick={() => setActiveVivaIdx(isSelected ? null : idx)}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-semibold text-xs text-slate-200 leading-relaxed">
                    {item.q}
                  </h4>
                  <div className="p-1 rounded bg-[#0a142c] text-amber-400 flex-shrink-0">
                    {isSelected ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </div>
                </div>

                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="pt-3 mt-3 border-t border-amber-500/15 text-xs text-slate-300 leading-relaxed font-sans"
                    >
                      {item.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
