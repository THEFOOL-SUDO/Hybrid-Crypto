import React, { useState } from 'react';
import { Copy, Check, Eye, EyeOff } from 'lucide-react';

export default function BitstreamViewer({ title, data, type = "bits", maxDisplay = 128, subtitle }) {
  const [copied, setCopied] = useState(false);
  const [showFull, setShowFull] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(typeof data === 'string' ? data : JSON.stringify(data));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const strData = typeof data === 'string' ? data : (Array.isArray(data) ? data.join(' ') : String(data));
  const isTruncated = strData.length > maxDisplay && !showFull;
  const displayedText = isTruncated ? strData.slice(0, maxDisplay) + '...' : strData;

  return (
    <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800/90 font-mono text-xs space-y-1.5">
      <div className="flex items-center justify-between">
        <div>
          <span className="font-semibold text-slate-300">{title}</span>
          {subtitle && <span className="text-slate-500 text-[10px] ml-2 font-sans">({subtitle})</span>}
        </div>
        <div className="flex items-center space-x-2">
          {strData.length > maxDisplay && (
            <button
              onClick={() => setShowFull(!showFull)}
              className="text-slate-400 hover:text-cyan-400 text-[11px] flex items-center space-x-1"
            >
              {showFull ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              <span>{showFull ? 'Compact' : 'Show All'}</span>
            </button>
          )}
          <button
            onClick={handleCopy}
            className="p-1 text-slate-400 hover:text-cyan-300 hover:bg-slate-800 rounded transition"
            title="Copy to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <div className="bg-black/60 p-2.5 rounded-lg border border-slate-900 overflow-x-auto text-[11px] leading-relaxed break-all">
        {type === "bits" ? (
          <span className="text-cyan-300 tracking-wider font-mono">
            {formatBitstream(displayedText)}
          </span>
        ) : type === "hex" ? (
          <span className="text-emerald-300 font-bold tracking-widest font-mono">
            {displayedText}
          </span>
        ) : (
          <span className="text-purple-300 font-mono">
            {displayedText}
          </span>
        )}
      </div>
    </div>
  );
}

function formatBitstream(bits) {
  // Format in 8-bit byte clusters if length > 8
  if (!/^[01]+$/.test(bits.replace(/\.\.\./g, ''))) return bits;
  const chunks = bits.match(/.{1,8}/g);
  return chunks ? chunks.join(' ') : bits;
}
