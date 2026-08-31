import React from 'react';
import { Shield, Lock, Unlock, Cpu, BookOpen, Sparkles } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, serverOnline, fxEnabled, setFxEnabled }) {
  const navItems = [
    { id: 'encrypt', label: 'Encryption Studio', fullLabel: 'Hybrid Encryption Studio', icon: Lock, color: 'text-cyan-400' },
    { id: 'decrypt', label: 'Decryption Studio', fullLabel: 'Hybrid Decryption Studio', icon: Unlock, color: 'text-emerald-400' },
    { id: 'playgrounds', label: 'Playgrounds', fullLabel: 'Algorithm Playgrounds', icon: Cpu, color: 'text-purple-400' },
    { id: 'academic', label: 'Viva & Attack Hub', fullLabel: 'Academic Viva & Attack Hub', icon: BookOpen, color: 'text-amber-400' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0b0f19]/90 backdrop-blur-md border-b border-slate-800 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-[4.25rem] py-2 gap-4">
          
          {/* Brand Logo & Title */}
          <div 
            className="flex items-center space-x-3 cursor-pointer flex-shrink-0 group" 
            onClick={() => setActiveTab('encrypt')}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-emerald-600 to-indigo-600 p-[2px] shadow-lg shadow-cyan-500/20 flex-shrink-0 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-[#0d1322] rounded-[10px] flex items-center justify-center">
                <Shield className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div className="flex flex-col justify-center">
              <div className="flex items-center space-x-2 whitespace-nowrap">
                <span className="font-extrabold text-base sm:text-lg tracking-tight bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
                  CRYPTO-HYBRID
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 flex-shrink-0">
                  Lab v1.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400 tracking-wide whitespace-nowrap">
                Hill Cipher · S-DES · LSB Steganography
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1.5 flex-shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-2 px-3 lg:px-3.5 py-2 rounded-xl text-xs lg:text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-slate-800 text-white shadow-inner border border-slate-700 shadow-cyan-500/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? item.color : 'text-slate-400'}`} />
                  <span className="hidden xl:inline">{item.fullLabel}</span>
                  <span className="xl:hidden">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Controls: FX Toggle & Server Status */}
          <div className="flex items-center space-x-2.5 flex-shrink-0">
            
            {/* FX Mode Toggle Button */}
            <button
              type="button"
              onClick={() => setFxEnabled(!fxEnabled)}
              className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                fxEnabled
                  ? 'bg-cyan-950/70 text-cyan-300 border-cyan-700/70 shadow-sm shadow-cyan-500/20'
                  : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-400'
              }`}
              title="Toggle Live Canvas & Cursor FX"
            >
              <Sparkles className={`w-3.5 h-3.5 ${fxEnabled ? 'text-cyan-400 animate-spin-slow' : 'text-slate-500'}`} />
              <span className="font-mono text-[10px]">{fxEnabled ? 'FX: ON' : 'FX: ECO'}</span>
            </button>

            {/* Server Status Indicator */}
            <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap ${
              serverOnline 
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60' 
                : 'bg-rose-950/60 text-rose-300 border-rose-800/60'
            }`}>
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${serverOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
              <span className="hidden sm:inline font-mono text-[11px]">{serverOnline ? 'API Connected' : 'API Offline'}</span>
            </div>
          </div>

        </div>
      </div>

      {/* Mobile / Tablet sub-navigation bar */}
      <div className="md:hidden flex overflow-x-auto px-4 py-2 border-t border-slate-800/80 bg-slate-950/70 space-x-2 scrollbar-none">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium transition-colors flex-shrink-0 cursor-pointer ${
                isActive ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
