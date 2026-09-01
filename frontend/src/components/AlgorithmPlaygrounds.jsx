import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, Cpu, Layers } from 'lucide-react';
import HillPlayground from './HillPlayground';
import SDESPlayground from './SDESPlayground';
import StegoPlayground from './StegoPlayground';

export default function AlgorithmPlaygrounds() {
  const [activeSubTab, setActiveSubTab] = useState('hill');

  const tabs = [
    { id: 'hill', label: '1. Hill Cipher Matrix Lab', icon: Key, color: 'text-amber-300' },
    { id: 'sdes', label: '2. Simplified DES (S-DES) Lab', icon: Cpu, color: 'text-yellow-400' },
    { id: 'stego', label: '3. LSB Steganography Lab', icon: Layers, color: 'text-amber-400' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Tab Selector Header with Staggered Motion */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-wrap gap-2 p-1.5 bg-[#060c1d]/90 rounded-2xl border border-amber-500/20"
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
                  ? 'bg-[#0a142c] text-amber-300 shadow-lg border border-amber-500/50'
                  : 'text-slate-400 hover:text-amber-200 hover:bg-[#0a142c]/50'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-amber-300' : t.color}`} />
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
