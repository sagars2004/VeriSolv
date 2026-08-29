import React from 'react';
import { ShieldCheck, Zap, ArrowRightLeft, Eye } from './icons.tsx';
import { Badge } from './ui/badge.tsx';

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
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-base tracking-tight text-white font-mono">
                Veri<span className="text-cyan-400">Solv</span>
              </span>
              <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 bg-cyan-950/40 text-[10px] py-0 px-2">
                MIDNIGHT ZK
              </Badge>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Confidential Cross-Chain Solvency Engine
            </p>
          </div>
        </div>

        {/* Persona & Studio Switcher */}
        <div className="flex items-center bg-slate-900/90 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setActiveTab('prover')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs font-semibold font-mono transition-all duration-150 ${
              activeTab === 'prover'
                ? 'bg-cyan-500 text-black shadow-sm font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Prover Studio</span>
          </button>

          <button
            onClick={() => setActiveTab('protocol')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs font-semibold font-mono transition-all duration-150 ${
              activeTab === 'protocol'
                ? 'bg-cyan-500 text-black shadow-sm font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>Protocol Consumer</span>
          </button>

          <button
            onClick={() => setActiveTab('inspector')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs font-semibold font-mono transition-all duration-150 ${
              activeTab === 'inspector'
                ? 'bg-cyan-500 text-black shadow-sm font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Privacy Inspector</span>
          </button>
        </div>

        {/* Network Status Badges */}
        <div className="hidden lg:flex items-center space-x-2 font-mono text-xs">
          <div className="flex items-center space-x-2 px-2.5 py-1 rounded bg-slate-900/90 border border-slate-800 text-slate-300">
            <span
              className={`w-2 h-2 rounded-full ${
                midnightConnected ? 'bg-cyan-400 animate-pulse' : 'bg-slate-500'
              }`}
            />
            <span className="text-[11px]">Midnight Preprod</span>
          </div>

          <div className="flex items-center space-x-2 px-2.5 py-1 rounded bg-slate-900/90 border border-slate-800 text-slate-300">
            <span
              className={`w-2 h-2 rounded-full ${
                evmConnected ? 'bg-emerald-400' : 'bg-slate-500'
              }`}
            />
            <span className="text-[11px]">Base Sepolia</span>
          </div>
        </div>
      </div>
    </header>
  );
};
