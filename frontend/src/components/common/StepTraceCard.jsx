import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Layers, Terminal } from 'lucide-react';

export default function StepTraceCard({ title, badge, icon: Icon = Terminal, children, defaultOpen = false, badgeColor = "cyan" }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const badgeStyles = {
    cyan: "bg-cyan-950/80 text-cyan-300 border-cyan-800/60",
    emerald: "bg-emerald-950/80 text-emerald-300 border-emerald-800/60",
    purple: "bg-purple-950/80 text-purple-300 border-purple-800/60",
    amber: "bg-amber-950/80 text-amber-300 border-amber-800/60",
  }[badgeColor] || "bg-slate-800 text-slate-300 border-slate-700";

  return (
    <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden transition-all duration-200">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-5 py-3.5 flex items-center justify-between bg-slate-900/60 hover:bg-slate-800/50 transition text-left"
      >
        <div className="flex items-center space-x-3">
          <div className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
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
          <span className="text-xs text-slate-500 font-mono">{isOpen ? 'Collapse' : 'Expand Trace'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-5 border-t border-slate-800/80 space-y-4 bg-slate-950/40">
          {children}
        </div>
      )}
    </div>
  );
}
