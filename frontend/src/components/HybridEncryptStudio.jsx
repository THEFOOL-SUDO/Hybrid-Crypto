import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Play, Download, ArrowRight, CheckCircle2, ShieldAlert, Binary, Layers, Eye, RefreshCw, Sparkles, Sliders } from 'lucide-react';
import MatrixInput from './common/MatrixInput';
import ImageDropzone from './common/ImageDropzone';
import BitstreamViewer from './common/BitstreamViewer';
import StepTraceCard from './common/StepTraceCard';
import { api } from '../services/api';

export default function HybridEncryptStudio({ onSendToDecrypt }) {
  // Inputs
  const [plaintext, setPlaintext] = useState('ATTACK AT DAWN 2026');
  const [dimension, setDimension] = useState(2);
  const [matrix, setMatrix] = useState([[9, 4], [5, 7]]);
  const [sdesKey, setSdesKey] = useState('1010000010');
  const [coverImage, setCoverImage] = useState(null);

  // Execution state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleRandomSDESKey = () => {
    let k = '';
    for (let i = 0; i < 10; i++) {
      k += Math.random() > 0.5 ? '1' : '0';
    }
    setSdesKey(k);
  };

  const handleBitToggle = (index) => {
    const bits = sdesKey.split('');
    bits[index] = bits[index] === '1' ? '0' : '1';
    setSdesKey(bits.join(''));
  };

  const handleEncrypt = async (e) => {
    e.preventDefault();
    setError(null);

    if (!plaintext.trim()) {
      setError('Please provide a plaintext message.');
      return;
    }
    if (!coverImage) {
      setError('Please select or generate a cover carrier image.');
      return;
    }
    if (!/^[01]{10}$/.test(sdesKey)) {
      setError('S-DES Key must be exactly 10 binary bits (0s and 1s).');
      return;
    }

    setLoading(true);
    try {
      const res = await api.pipelineEncrypt(plaintext, matrix, sdesKey, coverImage);
      setResult(res);
    } catch (err) {
      setError(err.message || 'Hybrid encryption failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadStego = () => {
    if (!result?.stages?.steganography?.stego_image_b64) return;
    const link = document.createElement('a');
    link.href = result.stages.steganography.stego_image_b64;
    link.download = 'stego_hybrid_payload.png';
    link.click();
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* Studio Header Banner with Spring Reveal */}
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, type: 'spring', stiffness: 220, damping: 20 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-[#0c1829] border border-cyan-900/50 p-6 md:p-8 shadow-2xl"
      >
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-800 text-cyan-300 text-xs font-semibold">
              <Lock className="w-3.5 h-3.5" />
              <span>Three-Layer Defense-in-Depth Pipeline</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Hybrid Encryption Studio
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              Transform plaintext through polygraphic <span className="text-cyan-300 font-medium">Hill substitution</span>, scramble blocks via <span className="text-purple-300 font-medium">S-DES rounds</span>, and conceal the ciphertext stream into carrier image <span className="text-emerald-300 font-medium">RGB LSBs</span>.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleEncrypt}
            disabled={loading}
            className="self-start md:self-center px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-cyan-500/25 flex items-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Executing Pipeline...</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>Run Hybrid Encryption</span>
              </>
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Error Alert */}
      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 rounded-2xl bg-rose-950/60 border border-rose-800/80 flex items-start space-x-3 text-rose-200 text-sm"
        >
          <ShieldAlert className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block">Encryption Error</span>
            <span>{error}</span>
          </div>
        </motion.div>
      )}

      {/* Pipeline Input Grid */}
      <form onSubmit={handleEncrypt} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Plaintext & Keys (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* 1. Plaintext Input Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-cyan-950 border border-cyan-800 text-cyan-400 font-bold text-xs flex items-center justify-center">
                  1
                </span>
                <h3 className="font-semibold text-sm text-slate-200">Plaintext Secret Message</h3>
              </div>
              <span className="text-xs text-slate-500 font-mono">
                {plaintext.replace(/[^A-Za-z]/g, '').length} Letters (mod {dimension})
              </span>
            </div>

            <textarea
              rows={3}
              value={plaintext}
              onChange={(e) => setPlaintext(e.target.value)}
              placeholder="Enter your confidential secret message here..."
              className="w-full p-3.5 bg-slate-950/80 text-slate-100 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono text-sm resize-none"
            />

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Auto-filters to A-Z and pads with 'X' to match matrix dimension.</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setPlaintext('CONFIDENTIAL APPLIED CRYPTOGRAPHY')}
                  className="hover:text-cyan-300 underline"
                >
                  Preset 1
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setPlaintext('TOP SECRET DEFENSE PROJECT')}
                  className="hover:text-cyan-300 underline"
                >
                  Preset 2
                </button>
              </div>
            </div>
          </motion.div>

          {/* 2. Hill Cipher Matrix Key Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <MatrixInput
              matrix={matrix}
              setMatrix={setMatrix}
              dimension={dimension}
              setDimension={setDimension}
              label="Layer 1: Hill Cipher Key Matrix"
            />
          </motion.div>

          {/* 3. S-DES 10-Bit Key Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-purple-950 border border-purple-800 text-purple-400 font-bold text-xs flex items-center justify-center">
                  2
                </span>
                <div>
                  <h3 className="font-semibold text-sm text-slate-200">Layer 2: S-DES 10-Bit Master Key</h3>
                  <p className="text-xs text-slate-400">Generates subkeys K1 and K2 via P10, LS-1, LS-2, P8</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRandomSDESKey}
                className="px-2.5 py-1 text-xs bg-slate-800/90 hover:bg-slate-700 text-purple-300 rounded-lg border border-slate-700 transition flex items-center space-x-1"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Random 10-Bit</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>Bit 1 (MSB)</span>
                <span>Bit 10 (LSB)</span>
              </div>
              <div className="grid grid-cols-10 gap-1.5 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
                {sdesKey.split('').map((bit, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleBitToggle(idx)}
                    className={`py-2 text-center font-mono font-bold text-sm rounded-lg transition-all border ${
                      bit === '1'
                        ? 'bg-purple-950 text-purple-300 border-purple-600 shadow-sm shadow-purple-500/20'
                        : 'bg-slate-900 text-slate-500 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {bit}
                  </button>
                ))}
              </div>
              <div className="flex justify-between items-center text-xs font-mono text-slate-400">
                <span>Decimal: <strong className="text-purple-300">{parseInt(sdesKey, 2)}</strong> / 1023</span>
                <span>Hex: <strong className="text-purple-300">0x{parseInt(sdesKey, 2).toString(16).toUpperCase()}</strong></span>
              </div>
            </div>
          </motion.div>

        </div>

        {/* Right Column: Cover Image & Actions (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
          >
            <ImageDropzone
              selectedImage={coverImage}
              setSelectedImage={setCoverImage}
              label="Layer 3: Carrier Image (LSB Stego)"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-3 text-xs text-slate-400"
          >
            <h4 className="font-semibold text-slate-200 flex items-center space-x-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Pipeline Data Flow</span>
            </h4>
            <div className="space-y-2 font-mono text-[11px]">
              <div className="flex items-center space-x-2">
                <span className="text-cyan-400 font-bold">P</span>
                <span>→ [Hill Matrix mod 26] → Intermediate Text</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-purple-400 font-bold">C₁</span>
                <span>→ [S-DES 8-bit Feistel] → Encrypted Bitstream</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-emerald-400 font-bold">C₂</span>
                <span>→ [64-bit Header + LSB] → Stego Carrier PNG</span>
              </div>
            </div>
          </motion.div>
        </div>

      </form>

      {/* Execution Results Section */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, type: 'spring', stiffness: 200 }}
          className="space-y-6 pt-6 border-t border-slate-800"
        >
          
          {/* Success Banner */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-emerald-950/70 via-slate-900 to-cyan-950/70 border border-emerald-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-2xl bg-emerald-900/60 border border-emerald-700 text-emerald-300">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Hybrid Encryption Complete</h3>
                <p className="text-xs text-slate-300">
                  Embedded {result.stages.steganography.stego_stats.total_embedded_bits} bits into carrier ({result.stages.steganography.stego_stats.utilization_percent}% capacity utilized).
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={handleDownloadStego}
                className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition flex items-center space-x-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Stego PNG</span>
              </button>

              {onSendToDecrypt && (
                <button
                  type="button"
                  onClick={() => onSendToDecrypt({
                    stegoB64: result.stages.steganography.stego_image_b64,
                    matrix: matrix,
                    sdesKey: sdesKey,
                    expectedPlaintext: result.stages.input.padded_plaintext
                  })}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs rounded-xl border border-cyan-800/80 transition flex items-center space-x-2 cursor-pointer"
                >
                  <span>Test in Decryption Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Stego Image & Visual Inspection Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-sm text-slate-200">Generated Stego Image</h4>
                <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/50">
                  Lossless PNG
                </span>
              </div>
              <div className="h-64 rounded-xl overflow-hidden bg-black border border-slate-800 flex items-center justify-center">
                <img
                  src={result.stages.steganography.stego_image_b64}
                  alt="Stego Image"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono bg-slate-950/70 p-2 rounded-lg border border-slate-800">
                <div>
                  <span className="text-slate-500 block text-[10px]">Magic Header:</span>
                  <span className="text-cyan-300 font-bold">{result.stages.steganography.stego_stats.magic_hex}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Payload Bits:</span>
                  <span className="text-purple-300 font-bold">{result.stages.steganography.stego_stats.payload_bits} b</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Utilization:</span>
                  <span className="text-emerald-300 font-bold">{result.stages.steganography.stego_stats.utilization_percent}%</span>
                </div>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-sm text-slate-200">Amplified LSB Bit-Plane</h4>
                <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/50">
                  LSB × 255
                </span>
              </div>
              <div className="h-64 rounded-xl overflow-hidden bg-black border border-slate-800 flex items-center justify-center">
                <img
                  src={result.stages.steganography.stego_bitplane_b64}
                  alt="LSB Bitplane"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <p className="text-[11px] text-slate-400 text-center">
                Visual representation of the Least Significant Bit plane. The modified header and ciphertext bits appear embedded sequentially in row-major order.
              </p>
            </div>
          </div>

          {/* Intermediate Data Representations */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <BitstreamViewer
              title="Stage 1: Hill Ciphertext"
              subtitle="Polygraphic letters"
              data={result.stages.hill_cipher.intermediate_ciphertext}
              type="text"
            />
            <BitstreamViewer
              title="Stage 2: S-DES Ciphertext (Hex)"
              subtitle="Byte stream"
              data={result.stages.sdes.ciphertext_hex}
              type="hex"
            />
            <BitstreamViewer
              title="Stage 3: Embedded Bitstream"
              subtitle="S-DES bit stream"
              data={result.stages.sdes.ciphertext_bin}
              type="bits"
            />
          </div>

          {/* Detailed Mathematical Execution Traces */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-200">Mathematical Execution Traces</h3>

            <StepTraceCard
              title="Layer 1: Hill Cipher Vector Multiplications"
              badge={`${result.stages.hill_cipher.traces.length} Blocks`}
              badgeColor="cyan"
            >
              <div className="space-y-3 text-xs font-mono">
                <div className="text-slate-400">
                  Normalized Padded Plaintext: <strong className="text-cyan-300">{result.stages.input.padded_plaintext}</strong> (Added {result.stages.input.pad_count} padding 'X's)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.stages.hill_cipher.traces.map((trace, idx) => (
                    <div key={idx} className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1.5">
                      <div className="flex justify-between border-b border-slate-800 pb-1 text-slate-400">
                        <span>Block #{trace.block_index + 1}: "{trace.input_chars}"</span>
                        <span className="text-cyan-300 font-bold">→ "{trace.output_chars}"</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Input Vector: [{trace.input_vector.join(', ')}]
                      </div>
                      <div className="space-y-0.5 text-[10px] text-slate-300">
                        {trace.calculation_steps.map((step, sIdx) => (
                          <div key={sIdx}>{step}</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </StepTraceCard>

            <StepTraceCard
              title="Layer 2: S-DES Key Schedule & Feistel Rounds"
              badge={`Subkeys K1: ${result.stages.sdes.key_trace.k1_bin}, K2: ${result.stages.sdes.key_trace.k2_bin}`}
              badgeColor="purple"
            >
              <div className="space-y-4 text-xs font-mono">
                <div className="bg-slate-900/90 p-3.5 rounded-xl border border-purple-900/40 space-y-2">
                  <div className="font-semibold text-purple-300 text-xs">S-DES Key Generation Schedule:</div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px] text-slate-300">
                    <div>10-Bit Key: <span className="text-cyan-300">{result.stages.sdes.key_trace.raw_key_bin}</span></div>
                    <div>P10 Permuted: <span className="text-slate-300">{result.stages.sdes.key_trace.p10_bin}</span></div>
                    <div>Round 1 Subkey K1: <span className="text-purple-300 font-bold">{result.stages.sdes.key_trace.k1_bin}</span></div>
                    <div>Round 2 Subkey K2: <span className="text-purple-300 font-bold">{result.stages.sdes.key_trace.k2_bin}</span></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs text-slate-400 block font-sans">First 4 Bytes Feistel Round Traces:</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {result.stages.sdes.traces.slice(0, 4).map((bTrace, idx) => (
                      <div key={idx} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 space-y-1 text-[11px]">
                        <div className="flex justify-between font-bold text-slate-300 border-b border-slate-800 pb-1">
                          <span>Char '{bTrace.char}' (ASCII {bTrace.trace.input_byte} = {bTrace.trace.input_bin})</span>
                          <span className="text-purple-300">0x{bTrace.trace.ciphertext_hex}</span>
                        </div>
                        <div className="text-slate-400">IP({bTrace.trace.input_bin}) = {bTrace.trace.ip_out}</div>
                        <div className="text-slate-400">Round 1 (K1): S0({bTrace.trace.round1.s0_in})={bTrace.trace.round1.s0_lookup}, S1({bTrace.trace.round1.s1_in})={bTrace.trace.round1.s1_lookup}</div>
                        <div className="text-slate-400">Swap: {bTrace.trace.swapped}</div>
                        <div className="text-slate-400">Round 2 (K2): S0={bTrace.trace.round2.s0_lookup}, S1={bTrace.trace.round2.s1_lookup}</div>
                        <div className="text-emerald-300 font-bold">IP⁻¹({bTrace.trace.pre_output}) = {bTrace.trace.ciphertext_bin}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </StepTraceCard>
          </div>

        </motion.div>
      )}
    </div>
  );
}
