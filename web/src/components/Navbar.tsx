import React from 'react';
import { ShieldCheck, Zap, ArrowRightLeft, Eye, ExternalLink, Shield } from 'lucide-react';

interface NavbarProps {
  activeTab: 'prover' | 'protocol' | 'inspector';
  setActiveTab: (tab: 'prover' | 'protocol' | 'inspector') => void;
  midnightConnected: boolean;
  evmConnected: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  midnightConnected,
  evmConnected,
}) => {
  return (
    <header className="sticky top-0 z-50 border-b border-surface-border/80 bg-[#070b12]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center space-x-3">
          <div className="relative group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-purple-600 p-[1.5px] shadow-glow-cyan transition-all duration-300 group-hover:scale-105">
              <div className="w-full h-full bg-[#070b12] rounded-[10px] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-lg tracking-tight text-white font-mono">
                Veri<span className="text-gradient-cyan">Solv</span>
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 font-mono border border-indigo-500/30 tracking-wide">
                MIDNIGHT ZK
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Confidential Cross-Chain Solvency Engine
            </p>
          </div>
        </div>

        {/* Persona & Studio Switcher */}
        <div className="flex items-center bg-surface-subtle/90 p-1 rounded-xl border border-surface-border shadow-inner">
          <button
            onClick={() => setActiveTab('prover')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeTab === 'prover'
                ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-md shadow-indigo-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-surface-hover/50'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-cyan-300" />
            <span>Prover Studio</span>
          </button>

          <button
            onClick={() => setActiveTab('protocol')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeTab === 'protocol'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-purple-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-surface-hover/50'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-purple-300" />
            <span>Protocol Consumer</span>
          </button>

          <button
            onClick={() => setActiveTab('inspector')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeTab === 'inspector'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md shadow-pink-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-surface-hover/50'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-pink-300" />
            <span>Privacy Inspector</span>
          </button>
        </div>

        {/* Network Status Badges */}
        <div className="hidden lg:flex items-center space-x-2.5 font-mono text-xs">
          <div className="flex items-center space-x-2 px-3 py-1 rounded-lg bg-surface/80 border border-surface-border text-slate-300">
            <span
              className={`w-2 h-2 rounded-full ${
                midnightConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
              }`}
            />
            <span className="text-[11px]">Midnight Preprod</span>
          </div>

          <div className="flex items-center space-x-2 px-3 py-1 rounded-lg bg-surface/80 border border-surface-border text-slate-300">
            <span
              className={`w-2 h-2 rounded-full ${
                evmConnected ? 'bg-cyan-400' : 'bg-slate-500'
              }`}
            />
            <span className="text-[11px]">Base Sepolia</span>
          </div>
        </div>
      </div>
    </header>
  );
};
