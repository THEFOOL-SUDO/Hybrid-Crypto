import React, { useState } from 'react';
import { Play, RotateCcw, ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import MatrixInput from './common/MatrixInput';
import StepTraceCard from './common/StepTraceCard';
import { api } from '../services/api';

export default function HillPlayground() {
  const [mode, setMode] = useState('encrypt');
  const [dimension, setDimension] = useState(2);
  const [matrix, setMatrix] = useState([[9, 4], [5, 7]]);
  const [inputText, setInputText] = useState('HELLO HILL CIPHER');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
        const res = await api.encryptHill(inputText, matrix);
        setResult(res);
      } else {
        const res = await api.decryptHill(inputText, matrix);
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
          <h2 className="text-xl font-bold text-white font-['Cinzel',sans-serif]">Hill Cipher Laboratory</h2>
          <p className="text-xs text-slate-400">
            Explore linear algebra polygraphic substitution over matrix rings modulo 26
          </p>
        </div>

        <div className="flex items-center bg-[#050b18] rounded-xl p-1 border border-amber-500/20 self-start">
          <button
            onClick={() => { setMode('encrypt'); setResult(null); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
              mode === 'encrypt' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Encryption (C = V · K mod 26)
          </button>
          <button
            onClick={() => { setMode('decrypt'); setResult(null); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
              mode === 'decrypt' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Decryption (P = C · K⁻¹ mod 26)
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleExecute} className="space-y-5">
        <MatrixInput
          matrix={matrix}
          setMatrix={setMatrix}
          dimension={dimension}
          setDimension={setDimension}
        />

        <div className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-3">
          <label className="block text-xs font-semibold text-slate-300">
            {mode === 'encrypt' ? 'Plaintext to Encrypt' : 'Ciphertext to Decrypt (A-Z only)'}
          </label>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value.toUpperCase())}
            placeholder={mode === 'encrypt' ? 'Enter message...' : 'Enter ciphertext...'}
            className="w-full px-4 py-2.5 bg-[#050b18]/90 text-slate-100 font-mono rounded-xl border border-amber-500/20 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 gold-btn text-xs rounded-xl shadow-lg transition flex items-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{mode === 'encrypt' ? 'Encrypt Text' : 'Decrypt Text'}</span>
          </button>
        </div>
      </form>

      {/* Result Display */}
      {result && (
        <div className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-4">
          <div className="flex items-center justify-between border-b border-amber-500/15 pb-3">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              {mode === 'encrypt' ? 'Resulting Ciphertext' : 'Recovered Plaintext'}
            </span>
            <span className="text-xs font-mono text-amber-300">
              {mode === 'encrypt' ? result.ciphertext.length : result.plaintext.length} Characters
            </span>
          </div>

          <div className="p-4 rounded-xl bg-black/80 border border-amber-500/30 font-mono text-xl font-bold text-amber-300 text-center tracking-widest">
            {mode === 'encrypt' ? result.ciphertext : result.plaintext}
          </div>

          <StepTraceCard
            title="Step-by-Step Vector Dot Products (mod 26)"
            badge={`${result.traces.length} Block Vectors`}
            badgeColor="amber"
            defaultOpen={true}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
              {result.traces.map((trace, idx) => (
                <div key={idx} className="bg-[#050b18]/80 p-3 rounded-xl border border-amber-500/15 space-y-1">
                  <div className="flex justify-between text-slate-400 font-bold border-b border-slate-800 pb-1">
                    <span>Block #{trace.block_index + 1}: "{trace.input_chars}"</span>
                    <span className="text-amber-400 font-bold">→ "{trace.output_chars}"</span>
                  </div>
                  <div className="text-slate-400 text-[11px]">Input Vector: [{trace.input_vector.join(', ')}]</div>
                  <div className="space-y-0.5 text-[10px] text-slate-300">
                    {trace.calculation_steps.map((st, i) => (
                      <div key={i}>{st}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </StepTraceCard>
        </div>
      )}
    </div>
  );
}
