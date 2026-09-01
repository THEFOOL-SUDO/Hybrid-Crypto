import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Unlock, Play, CheckCircle2, ShieldAlert, Copy, Check, Sparkles, RefreshCw, Key, Image as ImageIcon, HelpCircle, Activity, ArrowUpRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import MatrixInput from './common/MatrixInput';
import ImageDropzone from './common/ImageDropzone';
import BitstreamViewer from './common/BitstreamViewer';
import StepTraceCard from './common/StepTraceCard';
import { api } from '../services/api';

export default function HybridDecryptStudio({ prefilledData, onNavigateToAnalysis }) {
  const [stegoImage, setStegoImage] = useState(null);
  const [dimension, setDimension] = useState(2);
  const [matrix, setMatrix] = useState([[9, 4], [5, 7]]);
  const [sdesKey, setSdesKey] = useState('1010000010');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefilledData) {
      if (prefilledData.matrix) {
        setMatrix(prefilledData.matrix);
        setDimension(prefilledData.matrix.length);
      }
      if (prefilledData.sdesKey) {
        setSdesKey(prefilledData.sdesKey);
      }
      if (prefilledData.stegoB64) {
        fetch(prefilledData.stegoB64)
          .then((res) => res.blob())
          .then((blob) => {
            const file = new File([blob], 'stego_from_encrypt.png', { type: 'image/png' });
            setStegoImage(file);
          });
      }
    }
  }, [prefilledData]);

  const handleBitToggle = (index) => {
    const bits = sdesKey.split('');
    bits[index] = bits[index] === '1' ? '0' : '1';
    setSdesKey(bits.join(''));
  };

  const handleDecrypt = async (e) => {
    if (e) e.preventDefault();
    setError(null);
    setResult(null);

    if (!stegoImage) {
      setError('Please upload or drag a stego image to extract.');
      return;
    }
    if (!/^[01]{10}$/.test(sdesKey)) {
      setError('S-DES Key must be exactly 10 binary bits (0s and 1s).');
      return;
    }

    setLoading(true);
    try {
      const res = await api.pipelineDecrypt(matrix, sdesKey, stegoImage);
      setResult(res);

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err) {
      setError(err.message || 'Hybrid decryption failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPlaintext = () => {
    if (!result?.recovered_plaintext) return;
    navigator.clipboard.writeText(result.recovered_plaintext);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* Studio Header Banner */}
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
              <Unlock className="w-3.5 h-3.5 text-amber-400" />
              <span>Multi-Stage Diagnostic Inversion & Decipher Engine</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight font-['Cinzel',sans-serif]">
              Hybrid Decryption Studio
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              Extract concealed ciphertext bits from carrier <span className="text-amber-300 font-medium">RGB LSBs</span>, invert S-DES Feistel rounds via <span className="text-yellow-400 font-medium">subkeys K2/K1</span>, and compute modular inverse <span className="text-amber-200 font-medium">Hill matrix vectors</span> to recover original plaintext with telemetry diagnostics.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleDecrypt}
            disabled={loading}
            className="self-start md:self-center px-6 py-3.5 gold-btn rounded-xl flex items-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Diagnostic Decrypting...</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>Run Diagnostic Decryption</span>
              </>
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Error Alert with Intelligent Diagnostic Guidance */}
      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-5 rounded-2xl bg-rose-950/70 border border-rose-800 space-y-3 text-rose-200 text-sm shadow-xl"
        >
          <div className="flex items-start space-x-3">
            <ShieldAlert className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold text-base block text-rose-300">Decryption Failed</span>
              <span className="text-rose-100 font-mono text-xs">{error}</span>
            </div>
          </div>

          <div className="bg-[#050b18]/90 p-3.5 rounded-xl border border-rose-900/50 space-y-2 text-xs font-sans">
            <div className="font-semibold text-amber-300 flex items-center space-x-1.5">
              <HelpCircle className="w-4 h-4" />
              <span>Decipher Troubleshooting Diagnostics:</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px] leading-relaxed">
              <li>
                <strong>S-DES 10-Bit Key:</strong> Make sure the exact 10-bit binary key used during encryption is entered (e.g. <code className="text-amber-300 font-mono">1010000010</code>). Even a single bit difference inverts Feistel rounds incorrectly, yielding garbage characters.
              </li>
              <li>
                <strong>Hill Cipher Key Matrix:</strong> Ensure the $2\times2$ or $3\times3$ key matrix is identical to encryption and is coprime mod 26 ($\det \neq 0 \pmod{26}$).
              </li>
              <li>
                <strong>Carrier Format:</strong> Ensure the carrier image was saved losslessly as a <strong>PNG</strong>. If converted to lossy JPEG, the 64-bit magic header <code className="text-amber-300 font-mono">0x48594252</code> and LSBs get corrupted.
              </li>
            </ul>
          </div>
        </motion.div>
      )}

      {/* Input Grid */}
      <form onSubmit={handleDecrypt} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Image Upload (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
          >
            <ImageDropzone
              selectedImage={stegoImage}
              setSelectedImage={setStegoImage}
              label="Stego Carrier Image"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 }}
            className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-2 text-xs text-slate-400"
          >
            <h4 className="font-semibold text-slate-200 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Decryption Protocol Requirements</span>
            </h4>
            <p className="leading-relaxed">
              The stego image must contain the valid 32-bit Magic Header <code className="text-amber-300 font-mono">0x48594252</code>. Decryption will strictly fail if the image does not contain encoded hybrid data.
            </p>
          </motion.div>
        </div>

        {/* Right Column: Key Inversion Inputs (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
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
              label="Layer 1 Key: Hill Cipher Key Matrix (K)"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-amber-950/90 border border-amber-500/60 text-amber-300 font-bold text-xs flex items-center justify-center">
                  2
                </span>
                <h3 className="font-semibold text-sm text-slate-200">Layer 2 Key: S-DES 10-Bit Key</h3>
              </div>
              <span className="text-xs font-mono text-amber-300">
                Decimal: {parseInt(sdesKey, 2)}
              </span>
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
          </motion.div>

        </div>

      </form>

      {/* Decryption Success Results */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, type: 'spring', stiffness: 200 }}
          className="space-y-6 pt-6 border-t border-amber-500/20"
        >
          
          {/* Diagnostic Pipeline Stages Badge Row */}
          {result.diagnostics && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {result.diagnostics.map((diag, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-xs font-mono flex items-start space-x-2.5 ${
                    diag.status === 'PASSED'
                      ? 'bg-amber-950/30 border-amber-500/40 text-amber-300'
                      : diag.status === 'WARNING'
                      ? 'bg-yellow-950/30 border-yellow-500/40 text-yellow-300'
                      : 'bg-rose-950/40 border-rose-800/80 text-rose-300'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
                  <div>
                    <span className="font-bold block">{diag.stage}</span>
                    <span className="text-[11px] text-slate-300 font-sans">{diag.message}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Recovered Secret Plaintext Banner */}
          <div className="relative overflow-hidden p-6 md:p-8 rounded-3xl bg-gradient-to-r from-[#060c1d] via-[#141208] to-[#060c1d] border-2 border-amber-500/80 shadow-2xl shadow-amber-500/10 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-400 text-amber-400">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-xs uppercase font-extrabold tracking-widest text-amber-400 font-mono">
                    Lossless Recovery Verified
                  </span>
                  <h2 className="text-xl md:text-2xl font-black text-white font-['Cinzel',sans-serif]">
                    Recovered Plaintext Message
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyPlaintext}
                  className="px-5 py-2.5 gold-btn text-xs rounded-xl shadow-lg transition flex items-center space-x-2 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied to Clipboard' : 'Copy Plaintext'}</span>
                </button>

                {onNavigateToAnalysis && (
                  <button
                    onClick={() => onNavigateToAnalysis(result.recovered_plaintext)}
                    className="px-4 py-2.5 bg-[#0a142c] hover:bg-[#0f1d3f] text-amber-300 font-bold text-xs rounded-xl border border-amber-500/30 transition flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Activity className="w-4 h-4" />
                    <span>Analyze Entropy</span>
                  </button>
                )}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-black/90 border border-amber-500/40 text-amber-300 font-mono text-xl md:text-2xl font-bold tracking-widest text-center shadow-inner">
              {result.recovered_plaintext}
            </div>
          </div>

          {/* Reverse Stage Bitstreams */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <BitstreamViewer
              title="Stage 1: Extracted Payload Bits"
              subtitle={`${result.stages.steganography_extraction.payload_bit_count} bits`}
              data={result.stages.steganography_extraction.extracted_bits}
              type="bits"
            />
            <BitstreamViewer
              title="Stage 2: Extracted S-DES Cipher Bytes"
              subtitle="Hex stream"
              data={result.stages.steganography_extraction.extracted_hex}
              type="hex"
            />
            <BitstreamViewer
              title="Stage 3: S-DES Decrypted Text"
              subtitle="Intermediate Hill Cipher"
              data={result.stages.sdes_decryption.intermediate_hill_cipher}
              type="text"
            />
          </div>

          {/* Decryption Execution Traces */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-200">Reverse Mathematical Transformations</h3>

            <StepTraceCard
              title="Reverse S-DES Decryption (Round 1 uses K2, Round 2 uses K1)"
              badge="Inverse Feistel"
              badgeColor="yellow"
            >
              <div className="space-y-3 font-mono text-xs">
                <div className="text-slate-400">
                  Intermediate Hill String: <span className="text-amber-300 font-bold">{result.stages.sdes_decryption.intermediate_hill_cipher}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.stages.sdes_decryption.traces.slice(0, 4).map((t, idx) => (
                    <div key={idx} className="bg-[#050b18]/80 p-3 rounded-xl border border-amber-500/15 space-y-1 text-[11px]">
                      <div className="flex justify-between font-bold border-b border-slate-800 pb-1 text-slate-300">
                        <span>Cipher Byte: 0x{t.trace.input_cipher_byte.toString(16).toUpperCase()}</span>
                        <span className="text-amber-400 font-bold">→ Char '{t.trace.plaintext_char}' (ASCII {t.trace.plaintext_byte})</span>
                      </div>
                      <div className="text-slate-400">IP({t.trace.input_bin}) = {t.trace.ip_out}</div>
                      <div className="text-slate-400">Round 1 (K2): S0={t.trace.round1.s0_lookup}, S1={t.trace.round1.s1_lookup}</div>
                      <div className="text-slate-400">Swap: {t.trace.swapped}</div>
                      <div className="text-slate-400">Round 2 (K1): S0={t.trace.round2.s0_lookup}, S1={t.trace.round2.s1_lookup}</div>
                    </div>
                  ))}
                </div>
              </div>
            </StepTraceCard>

            <StepTraceCard
              title="Reverse Hill Cipher Vector Decryption (P = C · K⁻¹ mod 26)"
              badge="Matrix Inversion"
              badgeColor="amber"
            >
              <div className="space-y-3 font-mono text-xs">
                <div className="bg-[#050b18]/90 p-3 rounded-xl border border-amber-500/20 text-slate-300 text-[11px]">
                  <span>Applied Modular Inverse Matrix K⁻¹ mod 26:</span>
                  <div className="text-amber-300 mt-1">
                    {result.stages.hill_decryption.inv_matrix.map((r, i) => (
                      <div key={i}>[{r.join(', ')}]</div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.stages.hill_decryption.traces.map((trace, idx) => (
                    <div key={idx} className="bg-[#050b18]/80 p-3 rounded-xl border border-amber-500/15 space-y-1 text-[11px]">
                      <div className="flex justify-between border-b border-slate-800 pb-1 text-slate-400">
                        <span>Block #{trace.block_index + 1}: "{trace.input_chars}"</span>
                        <span className="text-amber-400 font-bold">→ "{trace.output_chars}"</span>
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
          </div>

        </motion.div>
      )}
    </div>
  );
}
