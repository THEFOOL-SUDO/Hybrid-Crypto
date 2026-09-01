import React, { useState, useEffect } from 'react';
import { Cpu, Play, RefreshCw, Key, ShieldAlert, Binary, Sparkles } from 'lucide-react';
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

  const cleanHexPreview = (hexStr) => {
    return hexStr.replace(/0x|0X|[\s,:\-_]/g, '').toUpperCase();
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/15 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white font-['Cinzel',sans-serif]">Simplified DES (S-DES) Laboratory</h2>
          <p className="text-xs text-slate-400">
            Explore 8-bit block Feistel architecture, S-box non-linearity, and 10-bit subkey derivation
          </p>
        </div>

        <div className="flex items-center bg-[#050b18] rounded-xl p-1 border border-amber-500/20 self-start">
          <button
            onClick={() => { setMode('encrypt'); setResult(null); setInputText('SECRET'); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
              mode === 'encrypt' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Encryption
          </button>
          <button
            onClick={() => { setMode('decrypt'); setResult(null); setInputText('A3 F8 12 7C'); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
              mode === 'decrypt' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Decryption (Flexible Hex)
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
      <div className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Key className="w-4 h-4 text-amber-400" />
            <h3 className="font-semibold text-sm text-slate-200">10-Bit Master Key Configuration</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              let k = '';
              for (let i = 0; i < 10; i++) k += Math.random() > 0.5 ? '1' : '0';
              setKey10(k);
            }}
            className="px-2.5 py-1 text-xs bg-[#0a142c] hover:bg-[#0f1d3f] text-amber-300 rounded-lg border border-amber-500/30 transition flex items-center space-x-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Random Key</span>
          </button>
        </div>

        <div className="grid grid-cols-10 gap-1.5 bg-[#050b18]/90 p-2.5 rounded-xl border border-amber-500/20">
          {key10.split('').map((bit, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleBitToggle(idx)}
              className={`py-2 text-center font-mono font-bold text-sm rounded-lg transition-all border cursor-pointer ${
                bit === '1'
                  ? 'bg-amber-950 text-amber-300 border-amber-500/80 shadow-sm'
                  : 'bg-[#081024] text-slate-500 border-slate-800 hover:border-slate-700'
              }`}
            >
              {bit}
            </button>
          ))}
        </div>

        {keySchedule && (
          <div className="bg-[#050b18]/80 p-3 rounded-xl border border-amber-500/15 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs font-mono">
            <div>
              <span className="text-slate-500 block text-[10px]">P10 Permuted:</span>
              <span className="text-slate-300">{keySchedule.p10_out}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">LS-1 (Halves):</span>
              <span className="text-slate-300">{keySchedule.ls1_left} | {keySchedule.ls1_right}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Subkey K1 (P8):</span>
              <span className="text-amber-300 font-bold">{keySchedule.k1_bin}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Subkey K2 (P8):</span>
              <span className="text-yellow-300 font-bold">{keySchedule.k2_bin}</span>
            </div>
          </div>
        )}
      </div>

      {/* Operation Form */}
      <form onSubmit={handleExecute} className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-4">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-semibold text-slate-300">
            {mode === 'encrypt'
              ? 'Plaintext to Encrypt'
              : 'Ciphertext to Decrypt (e.g. Hex "0x1A 0x2B" or "A3 F8 12")'}
          </label>

          {mode === 'decrypt' && (
            <div className="flex items-center space-x-1.5 text-[11px]">
              <span className="text-slate-500">Quick Samples:</span>
              <button
                type="button"
                onClick={() => setInputText('0x1A 0x2B')}
                className="px-2 py-0.5 bg-[#0a142c] hover:bg-[#0f1d3f] text-amber-300 rounded border border-amber-500/30 cursor-pointer font-mono"
              >
                0x1A 0x2B
              </button>
              <button
                type="button"
                onClick={() => setInputText('A3:F8:12:7C')}
                className="px-2 py-0.5 bg-[#0a142c] hover:bg-[#0f1d3f] text-yellow-300 rounded border border-yellow-500/30 cursor-pointer font-mono"
              >
                A3:F8:12
              </button>
            </div>
          )}
        </div>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={mode === 'encrypt' ? 'Enter text to encrypt with S-DES...' : 'Enter hex string (supports 0x, colons, spaces)...'}
          className="w-full px-4 py-2.5 bg-[#050b18]/90 text-slate-100 font-mono rounded-xl border border-amber-500/30 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
        />

        {mode === 'decrypt' && (
          <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
            <span>Sanitized Hex Target:</span>
            <span className="text-amber-300 font-bold bg-[#050b18] px-2 py-0.5 rounded border border-amber-500/20">
              {cleanHexPreview(inputText) || 'EMPTY'}
            </span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 gold-btn text-xs rounded-xl shadow-lg transition flex items-center space-x-2 cursor-pointer disabled:opacity-50"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{mode === 'encrypt' ? 'Encrypt with S-DES' : 'Decrypt Hex Stream'}</span>
        </button>
      </form>

      {/* Result Display */}
      {result && (
        <div className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-4">
          <div className="flex items-center justify-between border-b border-amber-500/15 pb-3">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              {mode === 'encrypt' ? 'Encrypted S-DES Hex Output' : 'Decrypted Output'}
            </span>
            <span className="text-xs font-mono text-amber-300">
              {mode === 'encrypt' ? result.ciphertext_hex : result.plaintext}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BitstreamViewer
              title="Ciphertext Hex Stream"
              data={mode === 'encrypt' ? result.ciphertext_hex : result.ciphertext_hex}
              type="hex"
            />
            <BitstreamViewer
              title="Binary Bitstream"
              data={mode === 'encrypt' ? result.ciphertext_bin : result.ciphertext_bin}
              type="bits"
            />
          </div>

          {result.traces && (
            <StepTraceCard
              title="Round-by-Round S-DES Feistel Traces"
              badge={`${result.traces.length} Byte Blocks`}
              badgeColor="yellow"
              defaultOpen={true}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                {result.traces.map((bTrace, idx) => (
                  <div key={idx} className="bg-[#050b18]/80 p-3 rounded-xl border border-amber-500/15 space-y-1">
                    <div className="flex justify-between font-bold text-slate-300 border-b border-slate-800 pb-1">
                      <span>Char '{bTrace.char}' (ASCII {bTrace.trace.input_byte} = {bTrace.trace.input_bin})</span>
                      <span className="text-amber-300">0x{bTrace.trace.ciphertext_hex}</span>
                    </div>
                    <div className="text-slate-400 text-[11px]">IP({bTrace.trace.input_bin}) = {bTrace.trace.ip_out}</div>
                    <div className="text-slate-400 text-[11px]">Round 1: S0={bTrace.trace.round1.s0_lookup}, S1={bTrace.trace.round1.s1_lookup}</div>
                    <div className="text-slate-400 text-[11px]">Swap: {bTrace.trace.swapped}</div>
                    <div className="text-slate-400 text-[11px]">Round 2: S0={bTrace.trace.round2.s0_lookup}, S1={bTrace.trace.round2.s1_lookup}</div>
                    <div className="text-amber-400 font-bold text-[11px]">IP⁻¹({bTrace.trace.pre_output}) = {bTrace.trace.ciphertext_bin}</div>
                  </div>
                ))}
              </div>
            </StepTraceCard>
          )}
        </div>
      )}
    </div>
  );
}
