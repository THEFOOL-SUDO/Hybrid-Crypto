import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Sparkles, RefreshCw, Key } from 'lucide-react';
import { api } from '../../services/api';

const PRESETS = {
  2: [
    { name: 'Standard 2x2 (det=17)', matrix: [[9, 4], [5, 7]] },
    { name: 'Classic Hill 2x2', matrix: [[3, 3], [2, 5]] },
    { name: 'Key "HILL"', matrix: [[7, 8], [11, 11]] }
  ],
  3: [
    { name: 'Standard 3x3 ("GYBNQKURP")', matrix: [[6, 24, 1], [13, 16, 10], [20, 17, 15]] },
    { name: 'Stallings 3x3', matrix: [[17, 17, 5], [21, 18, 21], [2, 2, 19]] }
  ]
};

export default function MatrixInput({ matrix, setMatrix, dimension, setDimension, label = "Hill Cipher Key Matrix (mod 26)" }) {
  const [validation, setValidation] = useState(null);
  const [phraseInput, setPhraseInput] = useState('');
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-cyan-950/70 border border-cyan-800 text-cyan-400">
            <Key className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-200">{label}</h3>
            <p className="text-xs text-slate-400">Linear polygraphic transformation modulo 26</p>
          </div>
        </div>

        {/* Matrix Size Toggle */}
        <div className="flex items-center bg-slate-900/90 rounded-lg p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => handleDimensionChange(2)}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
              dimension === 2 ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            2 × 2 Matrix
          </button>
          <button
            type="button"
            onClick={() => handleDimensionChange(3)}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
              dimension === 3 ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            3 × 3 Matrix
          </button>
        </div>
      </div>

      {/* Grid Inputs & Invertibility Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
        {/* Matrix Grid */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Matrix K ({dimension}×{dimension})
            </span>
            <div className="flex items-center space-x-1">
              <span className="text-[11px] text-slate-500">Presets:</span>
              {PRESETS[dimension]?.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handlePresetSelect(p.matrix)}
                  className="px-2 py-0.5 text-[10px] bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 transition"
                  title={p.name}
                >
                  P{idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`grid gap-2.5 p-3.5 rounded-xl bg-slate-950/70 border ${
              validation?.is_valid ? 'border-slate-800' : 'border-rose-900/60 bg-rose-950/10'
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
                    className="w-full text-center font-mono font-bold text-base py-2 bg-slate-900/90 text-cyan-300 rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition"
                  />
                  <span className="absolute bottom-1 right-2 text-[9px] font-mono text-slate-500">
                    {chrForVal(cell)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Live Mathematical Verification Box */}
        <div className="bg-slate-900/70 rounded-xl p-4 border border-slate-800/80 space-y-2.5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-semibold text-slate-300">Mod 26 Invertibility Check</span>
            {validation ? (
              validation.is_valid ? (
                <span className="flex items-center space-x-1 text-emerald-400 font-medium text-[11px] bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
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
                <span className="text-cyan-300">{validation.det}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">det(K) mod 26:</span>
                <span className="text-cyan-300">{validation.det_mod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">det⁻¹ mod 26:</span>
                <span className={validation.det_inv ? "text-emerald-300" : "text-rose-400"}>
                  {validation.det_inv !== null ? validation.det_inv : 'None (No Inverse)'}
                </span>
              </div>
              
              {validation.is_valid && validation.inv_matrix && (
                <div className="pt-1.5 border-t border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Inverse Matrix K⁻¹ mod 26:</span>
                  <div className="text-[11px] text-emerald-300 bg-slate-950/80 p-1.5 rounded font-mono border border-slate-800/80">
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
      <div className="pt-2 border-t border-slate-800/60 flex items-center gap-2">
        <input
          type="text"
          placeholder={`Enter ${dimension * dimension}-char keyphrase (e.g. ${dimension === 2 ? "'HILL'" : "'GYBNQKURP'"})...`}
          value={phraseInput}
          onChange={(e) => setPhraseInput(e.target.value)}
          className="flex-1 px-3 py-1.5 text-xs bg-slate-900/80 text-slate-200 rounded-lg border border-slate-700 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        />
        <button
          type="button"
          onClick={handleApplyPhrase}
          disabled={loading || !phraseInput.trim()}
          className="px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg border border-slate-700 transition disabled:opacity-50 flex items-center space-x-1"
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
