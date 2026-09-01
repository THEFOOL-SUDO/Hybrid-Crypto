import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Lock,
  Unlock,
  Activity,
  Cpu,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Menu,
  X,
  Compass
} from 'lucide-react';

export default function Sidebar({
  activeTab,
  setActiveTab,
  serverOnline,
  fxEnabled,
  setFxEnabled,
  collapsed,
  setCollapsed
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {
      id: 'encrypt',
      label: 'Encryption Studio',
      subtitle: 'Hill + S-DES + LSB',
      icon: Lock,
      color: 'text-amber-400',
      activeColor: 'bg-amber-500/15 border-amber-500/80 text-amber-300'
    },
    {
      id: 'decrypt',
      label: 'Decryption Studio',
      subtitle: 'Diagnostic Inversion',
      icon: Unlock,
      color: 'text-yellow-400',
      activeColor: 'bg-yellow-500/15 border-yellow-500/80 text-yellow-300'
    },
    {
      id: 'analysis',
      label: 'Cryptanalysis',
      subtitle: 'PSNR, Entropy, Avalanche',
      icon: Activity,
      color: 'text-amber-300',
      activeColor: 'bg-amber-400/15 border-amber-400/80 text-amber-200'
    },
    {
      id: 'playgrounds',
      label: 'Playgrounds',
      subtitle: 'Modular Algorithm Labs',
      icon: Cpu,
      color: 'text-amber-400',
      activeColor: 'bg-amber-500/15 border-amber-500/80 text-amber-300'
    },
    {
      id: 'academic',
      label: 'Viva & Attack Hub',
      subtitle: 'Evaluation & Defense',
      icon: BookOpen,
      color: 'text-yellow-400',
      activeColor: 'bg-yellow-500/15 border-yellow-500/80 text-yellow-300'
    },
  ];

  const handleTabClick = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Mobile Floating Gold Hamburger Trigger Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2.5 rounded-xl bg-[#081024]/95 border border-amber-500/40 text-amber-400 shadow-xl shadow-amber-500/10 backdrop-blur-md cursor-pointer"
          title="Toggle Navigation Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Backdrop Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="lg:hidden fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Panel Container */}
      <motion.aside
        initial={false}
        animate={{
          width: collapsed ? 80 : 270,
          x: mobileOpen ? 0 : 0
        }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className={`fixed top-0 left-0 bottom-0 z-40 bg-[#060c1d]/95 backdrop-blur-xl border-r border-amber-500/20 flex flex-col justify-between shadow-2xl transition-all ${
          mobileOpen ? 'translate-x-0 w-72' : 'max-lg:-translate-x-full'
        }`}
      >
        {/* Top Header: Logo & Collapse Button */}
        <div>
          <div className="p-4 border-b border-amber-500/15 flex items-center justify-between">
            <div
              className="flex items-center space-x-3 cursor-pointer overflow-hidden group"
              onClick={() => handleTabClick('encrypt')}
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-yellow-600 via-amber-500 to-amber-700 p-[1.5px] shadow-lg shadow-amber-500/20 flex-shrink-0 group-hover:scale-105 transition-transform">
                <div className="w-full h-full bg-[#081024] rounded-[10px] flex items-center justify-center">
                  <Shield className="w-5 h-5 text-amber-400" />
                </div>
              </div>

              {(!collapsed || mobileOpen) && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col whitespace-nowrap overflow-hidden"
                >
                  <span className="font-black text-sm tracking-wide bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent font-['Cinzel',sans-serif]">
                    CRYPTO-HYBRID
                  </span>
                  <span className="text-[10px] text-amber-300/60 uppercase tracking-widest font-mono">
                    Academic Lab v2.0
                  </span>
                </motion.div>
              )}
            </div>

            {/* Desktop Collapse Toggle Button */}
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex p-1.5 rounded-lg bg-[#0a142c] hover:bg-[#0f1d3f] border border-amber-500/30 text-amber-400 transition cursor-pointer"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full flex items-center space-x-3.5 p-3 rounded-xl text-left transition-all duration-200 cursor-pointer group relative ${
                    isActive
                      ? `${item.activeColor} border shadow-lg shadow-amber-500/10 font-bold`
                      : 'text-slate-400 hover:text-amber-200 hover:bg-[#0a142c]/70 border border-transparent'
                  }`}
                  title={collapsed && !mobileOpen ? item.label : undefined}
                >
                  <Icon
                    className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-amber-300' : item.color
                    }`}
                  />

                  {(!collapsed || mobileOpen) ? (
                    <div className="flex flex-col overflow-hidden whitespace-nowrap">
                      <span className="text-xs font-semibold text-slate-100 group-hover:text-amber-200">
                        {item.label}
                      </span>
                      <span className="text-[10px] text-slate-500 truncate">
                        {item.subtitle}
                      </span>
                    </div>
                  ) : null}

                  {/* Active Gilded Glow indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="sidebarActiveIndicator"
                      className="absolute right-2 w-1.5 h-5 rounded-full bg-gradient-to-b from-amber-300 to-yellow-500"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section: API Health & FX Toggle */}
        <div className="p-3 border-t border-amber-500/15 space-y-2">
          {/* FX Mode Toggle Button */}
          <button
            type="button"
            onClick={() => setFxEnabled(!fxEnabled)}
            className={`w-full flex items-center ${
              collapsed && !mobileOpen ? 'justify-center p-2.5' : 'justify-between px-3 py-2'
            } rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              fxEnabled
                ? 'bg-amber-950/40 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-500/10'
                : 'bg-[#081024] text-slate-500 border-slate-800 hover:text-slate-400'
            }`}
            title="Toggle Gilded Vault Canvas & Spotlight Effects"
          >
            <div className="flex items-center space-x-2">
              <Sparkles className={`w-4 h-4 ${fxEnabled ? 'text-amber-400 animate-spin-slow' : 'text-slate-500'}`} />
              {(!collapsed || mobileOpen) && <span>Gilded Visual FX</span>}
            </div>
            {(!collapsed || mobileOpen) && (
              <span className="font-mono text-[10px] uppercase font-bold text-amber-400">
                {fxEnabled ? 'ON' : 'ECO'}
              </span>
            )}
          </button>

          {/* Server Connectivity Status Pill */}
          <div
            className={`flex items-center ${
              collapsed && !mobileOpen ? 'justify-center p-2' : 'space-x-2 px-3 py-2'
            } rounded-xl text-xs border whitespace-nowrap ${
              serverOnline
                ? 'bg-[#06141a]/80 text-emerald-300 border-emerald-800/40'
                : 'bg-rose-950/40 text-rose-300 border-rose-800/40'
            }`}
            title={serverOnline ? 'FastAPI Backend Online (Port 8000)' : 'Backend API Offline'}
          >
            <span
              className={`w-2 h-2 rounded-full flex-shrink-0 ${
                serverOnline ? 'bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400' : 'bg-rose-500'
              }`}
            />
            {(!collapsed || mobileOpen) && (
              <div className="flex flex-col text-[10px] font-mono leading-tight">
                <span className="font-bold text-slate-300">
                  {serverOnline ? 'API Connected' : 'API Disconnected'}
                </span>
                <span className="text-slate-500 text-[9px]">v2.0 FastAPI</span>
              </div>
            )}
          </div>
        </div>
      </motion.aside>
    </>
  );
}
