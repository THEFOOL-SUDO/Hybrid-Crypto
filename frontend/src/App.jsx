import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import HybridEncryptStudio from './components/HybridEncryptStudio';
import HybridDecryptStudio from './components/HybridDecryptStudio';
import AlgorithmPlaygrounds from './components/AlgorithmPlaygrounds';
import AcademicVivaHub from './components/AcademicVivaHub';
import CryptoParticleCanvas from './components/effects/CryptoParticleCanvas';
import CustomCyberCursor from './components/effects/CustomCyberCursor';
import { api } from './services/api';
import { Shield } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('encrypt');
  const [serverOnline, setServerOnline] = useState(false);
  const [prefilledData, setPrefilledData] = useState(null);
  const [fxEnabled, setFxEnabled] = useState(true);

  // Check server health
  useEffect(() => {
    const pingServer = async () => {
      try {
        const res = await api.checkHealth();
        setServerOnline(res.status === 'ok');
      } catch {
        setServerOnline(false);
      }
    };

    pingServer();
    const interval = setInterval(pingServer, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSendToDecrypt = (data) => {
    setPrefilledData(data);
    setActiveTab('decrypt');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200 relative overflow-x-hidden">
      
      {/* Live Background Particle & Constellation Canvas */}
      <CryptoParticleCanvas fxEnabled={fxEnabled} />

      {/* Dual Cyber Cursor & Card Spotlight Follower */}
      <CustomCyberCursor fxEnabled={fxEnabled} />

      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        serverOnline={serverOnline}
        fxEnabled={fxEnabled}
        setFxEnabled={setFxEnabled}
      />

      {/* Main Content with Animated Tab Transitions */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 relative z-20">
        <AnimatePresence mode="wait">
          {activeTab === 'encrypt' && (
            <motion.div
              key="encrypt"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <HybridEncryptStudio onSendToDecrypt={handleSendToDecrypt} />
            </motion.div>
          )}

          {activeTab === 'decrypt' && (
            <motion.div
              key="decrypt"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <HybridDecryptStudio prefilledData={prefilledData} />
            </motion.div>
          )}

          {activeTab === 'playgrounds' && (
            <motion.div
              key="playgrounds"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <AlgorithmPlaygrounds />
            </motion.div>
          )}

          {activeTab === 'academic' && (
            <motion.div
              key="academic"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <AcademicVivaHub />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900 bg-[#07090e]/90 backdrop-blur-md py-8 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center space-x-2">
            <Shield className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold text-slate-400">
              Applied Cryptography Academic Project: Hybrid Model
            </span>
          </div>

          <div className="flex items-center space-x-4 font-mono text-[11px]">
            <span className="text-cyan-400">Hill (mod 26)</span>
            <span>·</span>
            <span className="text-purple-400">S-DES (10-bit)</span>
            <span>·</span>
            <span className="text-emerald-400">LSB Stego (PNG)</span>
          </div>

          <div>
            Built with React, Vite, Tailwind CSS, FastAPI & Pillow
          </div>
        </div>
      </footer>

    </div>
  );
}
