import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from './components/Sidebar';
import HybridEncryptStudio from './components/HybridEncryptStudio';
import HybridDecryptStudio from './components/HybridDecryptStudio';
import CryptanalysisHub from './components/CryptanalysisHub';
import AlgorithmPlaygrounds from './components/AlgorithmPlaygrounds';
import AcademicVivaHub from './components/AcademicVivaHub';
import CryptographicVaultCanvas from './components/effects/CryptographicVaultCanvas';
import CustomCyberCursor from './components/effects/CustomCyberCursor';
import { api } from './services/api';
import { Shield } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('encrypt');
  const [serverOnline, setServerOnline] = useState(false);
  const [prefilledData, setPrefilledData] = useState(null);
  const [analysisText, setAnalysisText] = useState('CONFIDENTIAL APPLIED CRYPTOGRAPHY 2026');
  const [fxEnabled, setFxEnabled] = useState(true);
  const [collapsed, setCollapsed] = useState(false);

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

  const handleNavigateToAnalysis = (text) => {
    if (text) setAnalysisText(text);
    setActiveTab('analysis');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#040814] text-slate-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-200 relative overflow-x-hidden">
      
      {/* Pictorial Animated Cryptographic Vault & Isometric Circuit Schematic Canvas */}
      <CryptographicVaultCanvas fxEnabled={fxEnabled} />

      {/* Dual Cyber Cursor & Card Spotlight Follower */}
      <CustomCyberCursor fxEnabled={fxEnabled} />

      {/* Collapsible Left Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        serverOnline={serverOnline}
        fxEnabled={fxEnabled}
        setFxEnabled={setFxEnabled}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      {/* Main Content Area with Dynamic Sidebar Spacing */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          collapsed ? 'lg:pl-20' : 'lg:pl-[270px]'
        }`}
      >
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 relative z-20">
          <AnimatePresence mode="wait">
            {activeTab === 'encrypt' && (
              <motion.div
                key="encrypt"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                <HybridEncryptStudio
                  onSendToDecrypt={handleSendToDecrypt}
                  onNavigateToAnalysis={handleNavigateToAnalysis}
                />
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
                <HybridDecryptStudio
                  prefilledData={prefilledData}
                  onNavigateToAnalysis={handleNavigateToAnalysis}
                />
              </motion.div>
            )}

            {activeTab === 'analysis' && (
              <motion.div
                key="analysis"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                <CryptanalysisHub initialText={analysisText} />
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
        <footer className="mt-auto border-t border-amber-500/15 bg-[#040814]/95 backdrop-blur-md py-6 px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-amber-400" />
              <span className="font-semibold text-slate-300 font-['Cinzel',sans-serif]">
                CRYPTO-HYBRID Academic Project v2.0
              </span>
            </div>

            <div className="flex items-center space-x-4 font-mono text-[11px]">
              <span className="text-amber-300">Hill (mod 26)</span>
              <span>·</span>
              <span className="text-yellow-400">S-DES (10-bit)</span>
              <span>·</span>
              <span className="text-amber-200">LSB Stego (PNG)</span>
              <span>·</span>
              <span className="text-amber-400">PSNR Quality</span>
            </div>

            <div className="text-[11px] text-slate-400">
              Classic Gold & Midnight Blue Edition
            </div>
          </div>
        </footer>
      </div>

    </div>
  );
}
