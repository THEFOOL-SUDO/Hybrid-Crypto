import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Play, Download, ArrowRight, CheckCircle2, ShieldAlert, Binary, Layers, Eye, RefreshCw, Sparkles, Sliders, Activity } from 'lucide-react';
import MatrixInput from './common/MatrixInput';
import ImageDropzone from './common/ImageDropzone';
import BitstreamViewer from './common/BitstreamViewer';
import StepTraceCard from './common/StepTraceCard';
import { api } from '../services/api';

export default function HybridEncryptStudio({ onSendToDecrypt, onNavigateToAnalysis }) {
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
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#060c1d] via-[#09142e] to-[#121f42] border border-amber-500/30 p-6 md:p-8 shadow-2xl shadow-amber-500/5"
      >
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-950/70 border border-amber-500/40 text-amber-300 text-xs font-semibold">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Three-Layer Defense-in-Depth Pipeline</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight font-['Cinzel',sans-serif]">
              Hybrid Encryption Studio
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              Transform plaintext through polygraphic <span className="text-amber-300 font-medium">Hill substitution</span>, scramble blocks via <span className="text-yellow-400 font-medium">S-DES Feistel rounds</span>, and conceal the ciphertext stream into carrier image <span className="text-amber-200 font-medium">RGB LSBs</span>.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleEncrypt}
            disabled={loading}
            className="self-start md:self-center px-6 py-3.5 gold-btn rounded-xl flex items-center space-x-2 cursor-pointer disabled:opacity-50"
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
            className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-amber-950/90 border border-amber-500/60 text-amber-300 font-bold text-xs flex items-center justify-center">
                  1
                </span>
                <h3 className="font-semibold text-sm text-slate-200">Plaintext Secret Message</h3>
              </div>
              <span className="text-xs text-amber-300/70 font-mono">
                {plaintext.replace(/[^A-Za-z]/g, '').length} Letters (mod {dimension})
              </span>
            </div>

            <textarea
              rows={3}
              value={plaintext}
              onChange={(e) => setPlaintext(e.target.value)}
              placeholder="Enter your confidential secret message here..."
              className="w-full p-3.5 bg-[#050b18]/90 text-slate-100 rounded-xl border border-amber-500/20 focus:outline-none focus:ring-2 focus:ring-amber-500/60 font-mono text-sm resize-none"
            />

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Auto-filters to A-Z and pads with 'X' to match matrix dimension.</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setPlaintext('CONFIDENTIAL APPLIED CRYPTOGRAPHY')}
                  className="hover:text-amber-300 underline cursor-pointer"
                >
                  Preset 1
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setPlaintext('TOP SECRET DEFENSE PROJECT')}
                  className="hover:text-amber-300 underline cursor-pointer"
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
            className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-amber-950/90 border border-amber-500/60 text-amber-300 font-bold text-xs flex items-center justify-center">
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
                className="px-2.5 py-1 text-xs bg-[#0a142c] hover:bg-[#0f1d3f] text-amber-300 rounded-lg border border-amber-500/30 transition flex items-center space-x-1 cursor-pointer"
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
              <div className="grid grid-cols-10 gap-1.5 bg-[#050b18]/90 p-2.5 rounded-xl border border-amber-500/20">
                {sdesKey.split('').map((bit, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleBitToggle(idx)}
                    className={`py-2 text-center font-mono font-bold text-sm rounded-lg transition-all border cursor-pointer ${
                      bit === '1'
                        ? 'bg-amber-950 text-amber-300 border-amber-500/80 shadow-sm shadow-amber-500/20'
                        : 'bg-[#081024] text-slate-500 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {bit}
                  </button>
                ))}
              </div>
              <div className="flex justify-between items-center text-xs font-mono text-slate-400">
                <span>Decimal: <strong className="text-amber-300">{parseInt(sdesKey, 2)}</strong> / 1023</span>
                <span>Hex: <strong className="text-amber-300">0x{parseInt(sdesKey, 2).toString(16).toUpperCase()}</strong></span>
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
            className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-3 text-xs text-slate-400"
          >
            <h4 className="font-semibold text-slate-200 flex items-center space-x-2">
              <Layers className="w-4 h-4 text-amber-400" />
              <span>Pipeline Data Flow</span>
            </h4>
            <div className="space-y-2 font-mono text-[11px]">
              <div className="flex items-center space-x-2">
                <span className="text-amber-400 font-bold">P</span>
                <span>→ [Hill Matrix mod 26] → Intermediate Text</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-yellow-400 font-bold">C₁</span>
                <span>→ [S-DES 8-bit Feistel] → Encrypted Bitstream</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-amber-300 font-bold">C₂</span>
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
          className="space-y-6 pt-6 border-t border-amber-500/20"
        >
          
          {/* Success Banner */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-[#06141a] via-[#081024] to-[#141208] border border-amber-500/40 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-2xl bg-amber-950/60 border border-amber-500/60 text-amber-300">
                <CheckCircle2 className="w-6 h-6 text-amber-400" />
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
                className="px-4 py-2.5 gold-btn text-xs rounded-xl shadow-lg transition flex items-center space-x-2 cursor-pointer"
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
                  className="px-4 py-2.5 bg-[#0a142c] hover:bg-[#0f1d3f] text-amber-300 font-bold text-xs rounded-xl border border-amber-500/40 transition flex items-center space-x-2 cursor-pointer"
                >
                  <span>Test in Decryption Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Stego Image & Visual Inspection Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-sm text-slate-200">Generated Stego Image</h4>
                <span className="text-[11px] font-mono text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/40">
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center text-xs font-mono bg-[#050b18]/80 p-2.5 rounded-lg border border-amber-500/20">
                <div>
                  <span className="text-slate-500 block text-[10px]">Magic Header:</span>
                  <span className="text-amber-300 font-bold">{result.stages.steganography.stego_stats.magic_hex}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Payload Bits:</span>
                  <span className="text-yellow-400 font-bold">{result.stages.steganography.stego_stats.payload_bits} b</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Utilization:</span>
                  <span className="text-amber-200 font-bold">{result.stages.steganography.stego_stats.utilization_percent}%</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">PSNR Quality:</span>
                  <span className="text-emerald-400 font-bold">
                    {result.stages.steganography.image_metrics ? `${result.stages.steganography.image_metrics.psnr_db} dB` : '> 50 dB'}
                  </span>
                </div>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-sm text-slate-200">Amplified LSB Bit-Plane</h4>
                <span className="text-[11px] font-mono text-yellow-300 bg-yellow-950/60 px-2 py-0.5 rounded border border-yellow-500/40">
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
              badgeColor="amber"
            >
              <div className="space-y-3 text-xs font-mono">
                <div className="text-slate-400">
                  Normalized Padded Plaintext: <strong className="text-amber-300">{result.stages.input.padded_plaintext}</strong> (Added {result.stages.input.pad_count} padding 'X's)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.stages.hill_cipher.traces.map((trace, idx) => (
                    <div key={idx} className="bg-[#050b18]/90 p-3 rounded-xl border border-amber-500/15 space-y-1.5">
                      <div className="flex justify-between border-b border-slate-800 pb-1 text-slate-400">
                        <span>Block #{trace.block_index + 1}: "{trace.input_chars}"</span>
                        <span className="text-amber-300 font-bold">→ "{trace.output_chars}"</span>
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
              badgeColor="yellow"
            >
              <div className="space-y-4 text-xs font-mono">
                <div className="bg-[#050b18]/90 p-3.5 rounded-xl border border-amber-500/20 space-y-2">
                  <div className="font-semibold text-amber-300 text-xs">S-DES Key Generation Schedule:</div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px] text-slate-300">
                    <div>10-Bit Key: <span className="text-amber-300">{result.stages.sdes.key_trace.raw_key_bin}</span></div>
                    <div>P10 Permuted: <span className="text-slate-300">{result.stages.sdes.key_trace.p10_bin}</span></div>
                    <div>Round 1 Subkey K1: <span className="text-yellow-300 font-bold">{result.stages.sdes.key_trace.k1_bin}</span></div>
                    <div>Round 2 Subkey K2: <span className="text-yellow-300 font-bold">{result.stages.sdes.key_trace.k2_bin}</span></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs text-slate-400 block font-sans">First 4 Bytes Feistel Round Traces:</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {result.stages.sdes.traces.slice(0, 4).map((bTrace, idx) => (
                      <div key={idx} className="bg-[#050b18]/80 p-3 rounded-xl border border-amber-500/15 space-y-1 text-[11px]">
                        <div className="flex justify-between font-bold text-slate-300 border-b border-slate-800 pb-1">
                          <span>Char '{bTrace.char}' (ASCII {bTrace.trace.input_byte} = {bTrace.trace.input_bin})</span>
                          <span className="text-amber-300">0x{bTrace.trace.ciphertext_hex}</span>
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
