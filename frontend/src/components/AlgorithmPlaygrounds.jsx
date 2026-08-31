import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, Cpu, Layers } from 'lucide-react';
import HillPlayground from './HillPlayground';
import SDESPlayground from './SDESPlayground';
import StegoPlayground from './StegoPlayground';

export default function AlgorithmPlaygrounds() {
  const [activeSubTab, setActiveSubTab] = useState('hill');

  const tabs = [
    { id: 'hill', label: '1. Hill Cipher Matrix Lab', icon: Key, color: 'text-cyan-400', activeBg: 'bg-cyan-600' },
    { id: 'sdes', label: '2. Simplified DES (S-DES) Lab', icon: Cpu, color: 'text-purple-400', activeBg: 'bg-purple-600' },
    { id: 'stego', label: '3. LSB Steganography Lab', icon: Layers, color: 'text-emerald-400', activeBg: 'bg-emerald-600' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Tab Selector Header with Staggered Motion */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-wrap gap-2 p-1.5 bg-slate-900/90 rounded-2xl border border-slate-800"
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeSubTab === t.id;
          return (
            <motion.button
              key={t.id}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveSubTab(t.id)}
              className={`flex-1 min-w-[200px] flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? `${t.activeBg} text-white shadow-lg`
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </motion.button>
          );
        })}
      </motion.div>

      {/* Active Playground View with AnimatePresence */}
      <AnimatePresence mode="wait">
        {activeSubTab === 'hill' && (
          <motion.div
            key="hill"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.2 }}
          >
            <HillPlayground />
          </motion.div>
        )}
        {activeSubTab === 'sdes' && (
          <motion.div
            key="sdes"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.2 }}
          >
            <SDESPlayground />
          </motion.div>
        )}
        {activeSubTab === 'stego' && (
          <motion.div
            key="stego"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.2 }}
          >
            <StegoPlayground />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
