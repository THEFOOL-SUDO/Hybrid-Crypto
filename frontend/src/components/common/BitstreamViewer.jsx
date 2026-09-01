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
    <div className="bg-[#050b18]/90 rounded-xl p-3.5 border border-amber-500/20 font-mono text-xs space-y-1.5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <span className="font-semibold text-slate-300">{title}</span>
          {subtitle && <span className="text-amber-300/60 text-[10px] ml-2 font-sans">({subtitle})</span>}
        </div>
        <div className="flex items-center space-x-2">
          {strData.length > maxDisplay && (
            <button
              onClick={() => setShowFull(!showFull)}
              className="text-slate-400 hover:text-amber-300 text-[11px] flex items-center space-x-1 cursor-pointer"
            >
              {showFull ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              <span>{showFull ? 'Compact' : 'Show All'}</span>
            </button>
          )}
          <button
            onClick={handleCopy}
            className="p-1 text-slate-400 hover:text-amber-300 hover:bg-[#0a142c] rounded transition cursor-pointer"
            title="Copy to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-amber-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <div className="bg-black/80 p-2.5 rounded-lg border border-amber-500/15 overflow-x-auto text-[11px] leading-relaxed break-all">
        {type === "bits" ? (
          <span className="text-amber-300 tracking-wider font-mono">
            {formatBitstream(displayedText)}
          </span>
        ) : type === "hex" ? (
          <span className="text-yellow-400 font-bold tracking-widest font-mono">
            {displayedText}
          </span>
        ) : (
          <span className="text-amber-200 font-mono">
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
