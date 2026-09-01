import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Sparkles, RefreshCw, Key, Dices } from 'lucide-react';
import { api } from '../../services/api';

const PRESETS = {
  2: [
    { name: 'Standard 2x2 (det=17)', matrix: [[9, 4], [5, 7]] },
    { name: 'Classic Hill 2x2', matrix: [[3, 3], [2, 5]] },
    { name: 'Diagonal Shift 2x2', matrix: [[3, 2], [5, 7]] },
    { name: 'Identity 2x2', matrix: [[1, 0], [0, 1]] }
  ],
  3: [
    { name: 'Standard 3x3 ("GYBNQKURP")', matrix: [[6, 24, 1], [13, 16, 10], [20, 17, 15]] },
    { name: 'Stallings 3x3 ("RRFVSVACT")', matrix: [[17, 17, 5], [21, 18, 21], [2, 2, 19]] },
    { name: 'Identity 3x3', matrix: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] }
  ]
};

export default function MatrixInput({ matrix, setMatrix, dimension, setDimension, label = "Hill Cipher Key Matrix (mod 26)" }) {
  const [validation, setValidation] = useState(null);
  const [phraseInput, setPhraseInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    validateMatrix(matrix);
  }, [matrix]);

  const validateMatrix = async (mat) => {
    try {
      const res = await api.validateHillMatrix(mat);
      setValidation(res);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCellChange = (r, c, val) => {
    const num = parseInt(val, 10);
    const newMat = matrix.map((row, rIdx) => 
      row.map((cell, cIdx) => (rIdx === r && cIdx === c ? (isNaN(num) ? 0 : num) : cell))
    );
    setMatrix(newMat);
  };

  const handleDimensionChange = (newDim) => {
    setDimension(newDim);
    const preset = PRESETS[newDim][0].matrix;
    setMatrix(preset);
  };

  const handlePresetSelect = (presetMat) => {
    setMatrix(presetMat);
  };

  const handleApplyPhrase = async () => {
    if (!phraseInput.trim()) return;
    setLoading(true);
    try {
      const res = await api.generateHillFromKeyphrase(phraseInput, dimension);
      setMatrix(res.matrix);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCoprime = async () => {
    setGenerating(true);
    try {
      const res = await api.generateCoprimeMatrix(dimension);
      if (res.matrix) {
        setMatrix(res.matrix);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-amber-950/70 border border-amber-500/40 text-amber-400">
            <Key className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-200">{label}</h3>
            <p className="text-xs text-slate-400">Linear polygraphic transformation modulo 26</p>
          </div>
        </div>

        {/* Matrix Size Toggle & Coprime Generator */}
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={handleGenerateCoprime}
            disabled={generating}
            className="px-2.5 py-1 text-xs bg-[#0a142c] hover:bg-[#0f1d3f] text-amber-300 rounded-lg border border-amber-500/30 transition flex items-center space-x-1 cursor-pointer disabled:opacity-50"
            title="Auto-generate a guaranteed invertible coprime matrix modulo 26"
          >
            <Dices className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            <span>Generate Invertible</span>
          </button>

          <div className="flex items-center bg-[#050b18] rounded-lg p-1 border border-amber-500/20">
            <button
              type="button"
              onClick={() => handleDimensionChange(2)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                dimension === 2 ? 'bg-amber-500 text-slate-950 font-bold shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              2 × 2
            </button>
            <button
              type="button"
              onClick={() => handleDimensionChange(3)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                dimension === 3 ? 'bg-amber-500 text-slate-950 font-bold shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              3 × 3
            </button>
          </div>
        </div>
      </div>

      {/* Grid Inputs & Invertibility Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
        {/* Matrix Grid */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-amber-300/80">
              Matrix K ({dimension}×{dimension})
            </span>
            <div className="flex items-center space-x-1">
              <span className="text-[11px] text-slate-500">Presets:</span>
              {PRESETS[dimension]?.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handlePresetSelect(p.matrix)}
                  className="px-2 py-0.5 text-[10px] bg-[#0a142c] hover:bg-[#0f1d3f] text-amber-300 rounded border border-amber-500/20 transition cursor-pointer"
                  title={p.name}
                >
                  P{idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`grid gap-2.5 p-3.5 rounded-xl bg-[#050b18]/90 border ${
              validation?.is_valid ? 'border-amber-500/20' : 'border-rose-900/60 bg-rose-950/10'
            }`}
            style={{ gridTemplateColumns: `repeat(${dimension}, minmax(0, 1fr))` }}
          >
            {matrix.map((row, r) =>
              row.map((cell, c) => (
                <div key={`${r}-${c}`} className="relative">
                  <input
                    type="number"
                    value={cell}
                    onChange={(e) => handleCellChange(r, c, e.target.value)}
                    className="w-full text-center font-mono font-bold text-base py-2 bg-[#081024] text-amber-300 rounded-lg border border-amber-500/30 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
                  />
                  <span className="absolute bottom-1 right-2 text-[9px] font-mono text-amber-400/60">
                    {chrForVal(cell)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Live Mathematical Verification Box */}
        <div className="bg-[#050b18]/80 rounded-xl p-4 border border-amber-500/20 space-y-2.5 text-xs">
          <div className="flex items-center justify-between border-b border-amber-500/15 pb-2">
            <span className="font-semibold text-slate-300">Mod 26 Invertibility Check</span>
            {validation ? (
              validation.is_valid ? (
                <span className="flex items-center space-x-1 text-amber-400 font-medium text-[11px] bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/40">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Invertible (Valid)</span>
                </span>
              ) : (
                <span className="flex items-center space-x-1 text-rose-400 font-medium text-[11px] bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800/60">
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Singular (Invalid)</span>
                </span>
              )
            ) : null}
          </div>

          {validation && (
            <div className="space-y-1.5 font-mono text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Determinant det(K):</span>
                <span className="text-amber-300 font-bold">{validation.det}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">det(K) mod 26:</span>
                <span className="text-yellow-400 font-bold">{validation.det_mod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">det⁻¹ mod 26:</span>
                <span className={validation.det_inv !== null ? "text-amber-300 font-bold" : "text-rose-400"}>
                  {validation.det_inv !== null ? validation.det_inv : 'None (No Inverse)'}
                </span>
              </div>
              
              {validation.is_valid && validation.inv_matrix && (
                <div className="pt-1.5 border-t border-amber-500/15">
                  <span className="text-[11px] text-slate-400 block mb-1">Inverse Matrix K⁻¹ mod 26:</span>
                  <div className="text-[11px] text-amber-300 bg-[#081024] p-1.5 rounded font-mono border border-amber-500/20">
                    {validation.inv_matrix.map((r, i) => (
                      <div key={i}>[{r.join(', ')}]</div>
                    ))}
                  </div>
                </div>
              )}

              {!validation.is_valid && (
                <div className="p-2 rounded bg-rose-950/40 border border-rose-800/50 text-rose-300 text-[11px] leading-relaxed">
                  {validation.error}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Keyphrase Helper */}
      <div className="pt-2 border-t border-amber-500/15 flex items-center gap-2">
        <input
          type="text"
          placeholder={`Enter ${dimension * dimension}-char keyphrase (e.g. ${dimension === 2 ? "'HILL'" : "'GYBNQKURP'"})...`}
          value={phraseInput}
          onChange={(e) => setPhraseInput(e.target.value)}
          className="flex-1 px-3 py-1.5 text-xs bg-[#050b18] text-slate-200 rounded-lg border border-amber-500/20 focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
        />
        <button
          type="button"
          onClick={handleApplyPhrase}
          disabled={loading || !phraseInput.trim()}
          className="px-3 py-1.5 text-xs font-semibold bg-[#0a142c] hover:bg-[#0f1d3f] text-amber-300 rounded-lg border border-amber-500/30 transition disabled:opacity-50 flex items-center space-x-1 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>From Phrase</span>
        </button>
      </div>
    </div>
  );
}

function chrForVal(v) {
  const norm = ((v % 26) + 26) % 26;
  return String.fromCharCode(65 + norm);
}
