import React, { useState, useEffect } from 'react';
import { Cpu, Play, RefreshCw, Key, ShieldAlert } from 'lucide-react';
import BitstreamViewer from './common/BitstreamViewer';
import StepTraceCard from './common/StepTraceCard';
import { api } from '../services/api';

const S0_MATRIX = [
  [1, 0, 3, 2],
  [3, 2, 1, 0],
  [0, 2, 1, 3],
  [3, 1, 3, 2]
];

const S1_MATRIX = [
  [0, 1, 2, 3],
  [2, 0, 1, 3],
  [3, 0, 1, 0],
  [2, 1, 0, 3]
];

export default function SDESPlayground() {
  const [key10, setKey10] = useState('1010000010');
  const [keySchedule, setKeySchedule] = useState(null);
  const [inputText, setInputText] = useState('SECRET');
  const [mode, setMode] = useState('encrypt');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (/^[01]{10}$/.test(key10)) {
      fetchKeySchedule(key10);
    }
  }, [key10]);

  const fetchKeySchedule = async (k) => {
    try {
      const data = await api.getSDESKeySchedule(k);
      setKeySchedule(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleBitToggle = (idx) => {
    const arr = key10.split('');
    arr[idx] = arr[idx] === '1' ? '0' : '1';
    setKey10(arr.join(''));
  };

  const handleExecute = async (e) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!inputText.trim()) {
      setError('Please provide text input.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'encrypt') {
        const res = await api.encryptSDES(inputText, key10);
        setResult(res);
      } else {
        const res = await api.decryptSDES(inputText, key10);
        setResult(res);
      }
    } catch (err) {
      setError(err.message || 'Operation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white">Simplified DES (S-DES) Laboratory</h2>
          <p className="text-xs text-slate-400">
            Explore 8-bit block Feistel architecture, S-box non-linearity, and 10-bit subkey derivation
          </p>
        </div>

        <div className="flex items-center bg-slate-900 rounded-xl p-1 border border-slate-800 self-start">
          <button
            onClick={() => { setMode('encrypt'); setResult(null); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
              mode === 'encrypt' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Encryption
          </button>
          <button
            onClick={() => { setMode('decrypt'); setResult(null); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
              mode === 'decrypt' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Decryption (Hex Input)
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 10-Bit Key & Key Scheduling Box */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Key className="w-4 h-4 text-purple-400" />
            <h3 className="font-semibold text-sm text-slate-200">10-Bit Master Key Configuration</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              let k = '';
              for (let i = 0; i < 10; i++) k += Math.random() > 0.5 ? '1' : '0';
              setKey10(k);
            }}
            className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-purple-300 rounded-lg border border-slate-700 transition flex items-center space-x-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Random Key</span>
          </button>
        </div>

        <div className="grid grid-cols-10 gap-1.5 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
          {key10.split('').map((bit, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleBitToggle(idx)}
              className={`py-2 text-center font-mono font-bold text-sm rounded-lg transition-all border ${
                bit === '1'
                  ? 'bg-purple-950 text-purple-300 border-purple-600 shadow-sm'
                  : 'bg-slate-900 text-slate-500 border-slate-800 hover:border-slate-700'
              }`}
            >
              {bit}
            </button>
          ))}
        </div>

        {keySchedule && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800 font-mono text-xs text-slate-300">
            <div>
              <span className="text-slate-500 block text-[10px]">P10 Permuted:</span>
              <span className="text-cyan-300">{keySchedule.trace.p10_bin}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">LS-1 Split Halves:</span>
              <span className="text-slate-300">{keySchedule.trace.ls1_left} | {keySchedule.trace.ls1_right}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Subkey K1 (8-bit):</span>
              <span className="text-purple-300 font-bold">{keySchedule.trace.k1_bin}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Subkey K2 (8-bit):</span>
              <span className="text-purple-300 font-bold">{keySchedule.trace.k2_bin}</span>
            </div>
          </div>
        )}
      </div>

      {/* S-Boxes Reference Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-panel p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
          <div className="flex justify-between items-center text-slate-300 font-semibold border-b border-slate-800 pb-1">
            <span>S-Box S₀ (Substitution Table)</span>
            <span className="text-[10px] text-slate-500 font-mono">Row=b1b4, Col=b2b3</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 font-mono text-center">
            {S0_MATRIX.map((row, r) =>
              row.map((val, c) => (
                <div key={`${r}-${c}`} className="p-1.5 rounded bg-slate-900 border border-slate-800 text-purple-300">
                  {val} ({val.toString(2).padStart(2, '0')})
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
          <div className="flex justify-between items-center text-slate-300 font-semibold border-b border-slate-800 pb-1">
            <span>S-Box S₁ (Substitution Table)</span>
            <span className="text-[10px] text-slate-500 font-mono">Row=b1b4, Col=b2b3</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 font-mono text-center">
            {S1_MATRIX.map((row, r) =>
              row.map((val, c) => (
                <div key={`${r}-${c}`} className="p-1.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">
                  {val} ({val.toString(2).padStart(2, '0')})
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Text Form */}
      <form onSubmit={handleExecute} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
        <label className="block text-xs font-semibold text-slate-300">
          {mode === 'encrypt' ? 'Plaintext String to Encrypt' : 'Hex Ciphertext String (e.g. A3F8...)'}
        </label>
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={mode === 'encrypt' ? 'Enter ASCII message...' : 'Enter hex string...'}
          className="w-full px-4 py-2.5 bg-slate-950/90 text-slate-100 font-mono rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-600/20 transition flex items-center space-x-2 cursor-pointer disabled:opacity-50"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{mode === 'encrypt' ? 'Execute S-DES Encryption' : 'Execute S-DES Decryption'}</span>
        </button>
      </form>

      {/* Execution Results */}
      {result && (
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mode === 'encrypt' ? (
              <>
                <BitstreamViewer
                  title="Ciphertext (Hex Stream)"
                  data={result.ciphertext_hex}
                  type="hex"
                />
                <BitstreamViewer
                  title="Ciphertext (Bitstream)"
                  data={result.ciphertext_bin}
                  type="bits"
                />
              </>
            ) : (
              <div className="col-span-2 p-4 rounded-xl bg-black/70 border border-purple-900/60 font-mono text-xl font-bold text-purple-300 text-center tracking-wider">
                Recovered Plaintext: {result.plaintext}
              </div>
            )}
          </div>

          <StepTraceCard
            title="Feistel Round Byte-by-Byte Traces"
            badge={`${result.byte_traces.length} Bytes`}
            badgeColor="purple"
            defaultOpen={true}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
              {result.byte_traces.map((bt, idx) => (
                <div key={idx} className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1 text-[11px]">
                  <div className="flex justify-between font-bold text-slate-300 border-b border-slate-800 pb-1">
                    <span>Byte #{idx + 1}: '{bt.char || bt.cipher_byte}'</span>
                    <span className="text-purple-300">0x{bt.trace.ciphertext_hex || bt.trace.plaintext_char}</span>
                  </div>
                  <div className="text-slate-400">IP: {bt.trace.ip_out}</div>
                  <div className="text-slate-400">R1 S0: {bt.trace.round1.s0_lookup}</div>
                  <div className="text-slate-400">R1 S1: {bt.trace.round1.s1_lookup}</div>
                  <div className="text-slate-400">SW: {bt.trace.swapped}</div>
                  <div className="text-slate-400">R2 S0: {bt.trace.round2.s0_lookup}</div>
                  <div className="text-slate-400">R2 S1: {bt.trace.round2.s1_lookup}</div>
                </div>
              ))}
            </div>
          </StepTraceCard>
        </div>
      )}
    </div>
  );
}
