import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Unlock, Play, CheckCircle2, ShieldAlert, Copy, Check, Sparkles, RefreshCw, Key, Image as ImageIcon } from 'lucide-react';
import confetti from 'canvas-confetti';
import MatrixInput from './common/MatrixInput';
import ImageDropzone from './common/ImageDropzone';
import BitstreamViewer from './common/BitstreamViewer';
import StepTraceCard from './common/StepTraceCard';
import { api } from '../services/api';

export default function HybridDecryptStudio({ prefilledData }) {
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
    e.preventDefault();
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
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-[#0e241e] border border-emerald-900/50 p-6 md:p-8 shadow-2xl"
      >
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs font-semibold">
              <Unlock className="w-3.5 h-3.5" />
              <span>Reverse Extraction & Cryptographic Decryption</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Hybrid Decryption Studio
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              Extract concealed ciphertext bits from carrier <span className="text-emerald-300 font-medium">RGB LSBs</span>, invert S-DES Feistel rounds via <span className="text-purple-300 font-medium">subkeys K2/K1</span>, and compute modular inverse <span className="text-cyan-300 font-medium">Hill matrix vectors</span> to recover original plaintext.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleDecrypt}
            disabled={loading}
            className="self-start md:self-center px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/25 flex items-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Decrypting Pipeline...</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>Run Hybrid Decryption</span>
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
            <span className="font-semibold block">Decryption Error</span>
            <span>{error}</span>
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
            className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-2 text-xs text-slate-400"
          >
            <h4 className="font-semibold text-slate-200 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Decryption Protocol Requirements</span>
            </h4>
            <p className="leading-relaxed">
              The stego image must contain the valid 32-bit Magic Header <code className="text-emerald-300 font-mono">0x48594252</code>. Decryption will strictly fail if the image does not contain encoded hybrid data.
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
            className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-purple-950 border border-purple-800 text-purple-400 font-bold text-xs flex items-center justify-center">
                  2
                </span>
                <h3 className="font-semibold text-sm text-slate-200">Layer 2 Key: S-DES 10-Bit Key</h3>
              </div>
              <span className="text-xs font-mono text-purple-300">
                Decimal: {parseInt(sdesKey, 2)}
              </span>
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
          </motion.div>

        </div>

      </form>

      {/* Decryption Success Results */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, type: 'spring', stiffness: 200 }}
          className="space-y-6 pt-6 border-t border-slate-800"
        >
          
          {/* Recovered Secret Plaintext Banner */}
          <div className="relative overflow-hidden p-6 md:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-emerald-950/50 to-slate-900 border-2 border-emerald-500/80 shadow-2xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400 text-emerald-400">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-400">
                    Lossless Recovery Verified
                  </span>
                  <h2 className="text-xl md:text-2xl font-black text-white">
                    Recovered Plaintext Message
                  </h2>
                </div>
              </div>

              <button
                onClick={handleCopyPlaintext}
                className="self-start md:self-center px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition flex items-center space-x-2 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied to Clipboard' : 'Copy Plaintext'}</span>
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-black/80 border border-emerald-900/80 text-emerald-300 font-mono text-xl md:text-2xl font-bold tracking-widest text-center shadow-inner">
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
              badgeColor="purple"
            >
              <div className="space-y-3 font-mono text-xs">
                <div className="text-slate-400">
                  Intermediate Hill String: <span className="text-cyan-300 font-bold">{result.stages.sdes_decryption.intermediate_hill_cipher}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.stages.sdes_decryption.traces.slice(0, 4).map((t, idx) => (
                    <div key={idx} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 space-y-1 text-[11px]">
                      <div className="flex justify-between font-bold border-b border-slate-800 pb-1 text-slate-300">
                        <span>Cipher Byte: 0x{t.trace.input_cipher_byte.toString(16).toUpperCase()}</span>
                        <span className="text-emerald-400 font-bold">→ Char '{t.trace.plaintext_char}' (ASCII {t.trace.plaintext_byte})</span>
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
              badgeColor="cyan"
            >
              <div className="space-y-3 font-mono text-xs">
                <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-slate-300 text-[11px]">
                  <span>Applied Modular Inverse Matrix K⁻¹ mod 26:</span>
                  <div className="text-cyan-300 mt-1">
                    {result.stages.hill_decryption.inv_matrix.map((r, i) => (
                      <div key={i}>[{r.join(', ')}]</div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.stages.hill_decryption.traces.map((trace, idx) => (
                    <div key={idx} className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1 text-[11px]">
                      <div className="flex justify-between border-b border-slate-800 pb-1 text-slate-400">
                        <span>Block #{trace.block_index + 1}: "{trace.input_chars}"</span>
                        <span className="text-emerald-400 font-bold">→ "{trace.output_chars}"</span>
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
