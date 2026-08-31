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
        className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 border border-amber-900/40 p-6 md:p-8 space-y-2 shadow-2xl"
      >
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-800 text-amber-300 text-xs font-semibold">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Evaluation & Defense Preparation</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white">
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
          className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4"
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
                className="w-full p-2 bg-slate-950 rounded-lg border border-slate-700 text-cyan-300"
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
                className="w-full p-2 bg-slate-950 rounded-lg border border-slate-700 text-purple-300"
              />
              <span className="text-[10px] text-slate-500">Hex: 0x{cipherByte.toString(16).toUpperCase()}</span>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleRunSDESCrack}
            disabled={sdesLoading}
            className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-600/20 transition flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-current" />
            <span>{sdesLoading ? 'Cracking...' : 'Launch 1,024 Key Exhaustion'}</span>
          </motion.button>

          {sdesAttackRes && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-950/90 p-3.5 rounded-xl border border-rose-900/50 space-y-2 font-mono text-xs text-slate-300"
            >
              <div className="flex justify-between border-b border-slate-800 pb-1">
                <span>Search Space: <strong className="text-cyan-300">1,024 Keys</strong></span>
                <span>Time: <strong className="text-emerald-400">{sdesAttackRes.elapsed_ms} ms</strong></span>
              </div>
              <div>
                Found <strong className="text-rose-400">{sdesAttackRes.matching_keys_count}</strong> Candidate Key(s):
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {sdesAttackRes.matching_keys.slice(0, 6).map((k, i) => (
                    <span key={i} className="px-2 py-0.5 bg-slate-900 text-purple-300 rounded border border-purple-800/60 text-[11px]">
                      {k.key_bin} ({k.key_hex})
                    </span>
                  ))}
                  {sdesAttackRes.matching_keys.length > 6 && <span className="text-slate-500">+ more</span>}
                </div>
              </div>
              <p className="text-[10px] text-slate-400 font-sans leading-relaxed pt-1 border-t border-slate-800/80">
                {sdesAttackRes.analysis}
              </p>
            </motion.div>
          )}
        </motion.div>

        {/* 2. Hill Cipher Known-Plaintext Attack */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4"
        >
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-cyan-950/80 border border-cyan-800 text-cyan-400">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-slate-200">Hill Cipher Known-Plaintext Solver</h3>
              <p className="text-xs text-slate-400">Recovers K = P⁻¹ · C (mod 26) in O(n³) time</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div>
              <label className="text-slate-400 block mb-1">Known Plaintext (4 chars):</label>
              <input
                type="text"
                maxLength={4}
                value={hillP}
                onChange={(e) => setHillP(e.target.value.toUpperCase())}
                className="w-full p-2 bg-slate-950 rounded-lg border border-slate-700 text-cyan-300"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Known Ciphertext (4 chars):</label>
              <input
                type="text"
                maxLength={4}
                value={hillC}
                onChange={(e) => setHillC(e.target.value.toUpperCase())}
                className="w-full p-2 bg-slate-950 rounded-lg border border-slate-700 text-purple-300"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleRunHillAttack}
            disabled={hillLoading}
            className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-600/20 transition flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-current" />
            <span>{hillLoading ? 'Solving Equations...' : 'Solve Linear Matrix Equations'}</span>
          </motion.button>

          {hillAttackRes && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-950/90 p-3.5 rounded-xl border border-cyan-900/50 space-y-2 font-mono text-xs text-slate-300"
            >
              {hillAttackRes.success ? (
                <>
                  <div className="text-emerald-400 font-bold">Successfully Recovered Key Matrix K:</div>
                  <div className="bg-black/80 p-2 rounded border border-slate-800 text-cyan-300">
                    {hillAttackRes.recovered_key_matrix.map((r, i) => (
                      <div key={i}>[{r.join(', ')}]</div>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-400 font-sans leading-relaxed">
                    {hillAttackRes.analysis}
                  </p>
                </>
              ) : (
                <div className="text-rose-400 text-xs">{hillAttackRes.error}</div>
              )}
            </motion.div>
          )}
        </motion.div>

      </div>

      {/* Comparative Security Matrix Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4"
      >
        <h3 className="text-base font-bold text-slate-200 flex items-center space-x-2">
          <Info className="w-4 h-4 text-cyan-400" />
          <span>Cryptographic Security & Properties Comparison Matrix</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300 border-collapse">
            <thead className="bg-slate-900 text-slate-400 uppercase font-mono text-[11px]">
              <tr>
                <th className="p-3 border border-slate-800">Technique / Layer</th>
                <th className="p-3 border border-slate-800">Security Goal</th>
                <th className="p-3 border border-slate-800">Key Space / Complexity</th>
                <th className="p-3 border border-slate-800">Primary Vulnerability</th>
                <th className="p-3 border border-slate-800">Modern Assessment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono text-[11px]">
              <tr className="hover:bg-slate-900/40">
                <td className="p-3 border border-slate-800 font-bold text-cyan-400">Hill Cipher</td>
                <td className="p-3 border border-slate-800">Polygraphic Substitution</td>
                <td className="p-3 border border-slate-800">~26⁴ ≈ 456,976 (2×2)</td>
                <td className="p-3 border border-slate-800 text-rose-400">Known-Plaintext Attack (Linear matrix solver)</td>
                <td className="p-3 border border-slate-800 text-amber-400">Insecure (Educational only)</td>
              </tr>
              <tr className="hover:bg-slate-900/40">
                <td className="p-3 border border-slate-800 font-bold text-purple-400">Simplified DES (S-DES)</td>
                <td className="p-3 border border-slate-800">Confusion & Diffusion (Feistel)</td>
                <td className="p-3 border border-slate-800">2¹⁰ = 1,024 keys</td>
                <td className="p-3 border border-slate-800 text-rose-400">Exhaustive Brute Force in &lt;1 ms</td>
                <td className="p-3 border border-slate-800 text-amber-400">Insecure (Pedagogical toy)</td>
              </tr>
              <tr className="hover:bg-slate-900/40">
                <td className="p-3 border border-slate-800 font-bold text-emerald-400">LSB Steganography</td>
                <td className="p-3 border border-slate-800">Concealment (Channel Obscurity)</td>
                <td className="p-3 border border-slate-800">N/A (Spatial embedding)</td>
                <td className="p-3 border border-slate-800 text-rose-400">Lossy compression (JPEG) & Chi-Square analysis</td>
                <td className="p-3 border border-slate-800 text-amber-400">Complementary (Not encryption)</td>
              </tr>
              <tr className="hover:bg-slate-900/40 bg-slate-900/20">
                <td className="p-3 border border-slate-800 font-bold text-slate-100">AES-256 (Industry Standard)</td>
                <td className="p-3 border border-slate-800">High Confidentiality & Integrity</td>
                <td className="p-3 border border-slate-800 text-emerald-400">2²⁵⁶ ≈ 1.15 × 10⁷⁷ keys</td>
                <td className="p-3 border border-slate-800 text-slate-400">Implementation side-channels only</td>
                <td className="p-3 border border-slate-800 text-emerald-400 font-bold">Secure (Post-Quantum ready)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Top 8 Viva Questions & Answers Accordion with Animation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-200 flex items-center space-x-2">
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>Top Viva & Evaluation Questions with Model Answers</span>
          </h3>
          <span className="text-xs text-slate-500 font-mono">8 Curated Questions</span>
        </div>

        <div className="space-y-3">
          {VIVA_QUESTIONS.map((item, idx) => {
            const isOpen = activeVivaIdx === idx;
            return (
              <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/60 overflow-hidden">
                <button
                  onClick={() => setActiveVivaIdx(isOpen ? -1 : idx)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-900/60 transition"
                >
                  <span className="font-semibold text-sm text-slate-200 pr-4">{item.q}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-amber-400 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" />}
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="p-4 pt-0 text-xs text-slate-300 leading-relaxed border-t border-slate-900 bg-slate-900/30"
                    >
                      <p className="p-3 rounded-lg bg-black/40 border border-slate-800/80 font-mono text-[11px] text-amber-200/90">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </motion.div>

    </div>
  );
}
