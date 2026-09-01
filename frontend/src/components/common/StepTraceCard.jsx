import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Layers, Terminal } from 'lucide-react';

export default function StepTraceCard({ title, badge, icon: Icon = Terminal, children, defaultOpen = false, badgeColor = "gold" }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const badgeStyles = {
    gold: "bg-amber-950/80 text-amber-300 border-amber-500/50",
    amber: "bg-amber-950/80 text-amber-300 border-amber-500/50",
    yellow: "bg-yellow-950/80 text-yellow-300 border-yellow-500/50",
    purple: "bg-purple-950/80 text-purple-300 border-purple-800/60",
    cyan: "bg-amber-950/80 text-amber-300 border-amber-500/50",
    emerald: "bg-emerald-950/80 text-emerald-300 border-emerald-800/60",
  }[badgeColor] || "bg-[#0a142c] text-amber-300 border-amber-500/30";

  return (
    <div className="glass-panel rounded-2xl border border-amber-500/20 overflow-hidden transition-all duration-200">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-5 py-3.5 flex items-center justify-between bg-[#060c1d]/80 hover:bg-[#09142e] transition text-left cursor-pointer"
      >
        <div className="flex items-center space-x-3">
          <div className="p-1.5 rounded-lg bg-[#0a142c] border border-amber-500/30 text-amber-400">
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-sm text-slate-200">{title}</span>
            {badge && (
              <span className={`ml-2.5 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${badgeStyles}`}>
                {badge}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2 text-slate-400">
          <span className="text-xs text-amber-300/60 font-mono">{isOpen ? 'Collapse' : 'Expand Trace'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4 text-amber-400" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-5 border-t border-amber-500/15 space-y-4 bg-[#040814]/70">
          {children}
        </div>
      )}
    </div>
  );
}
