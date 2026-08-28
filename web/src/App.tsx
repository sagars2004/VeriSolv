import React, { useState } from 'react';
import { ShieldCheck, ArrowRightLeft, Eye, Lock, Zap, CheckCircle2, Cpu, ExternalLink } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'prover' | 'protocol' | 'inspector'>('prover');

  return (
    <div className="min-h-screen bg-[#070b12] text-slate-100 bg-grid-cyber relative flex flex-col">
      {/* Background glow orb */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-indigo-500/10 via-cyan-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-surface-border/60 bg-[#070b12]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 p-[1.5px] shadow-glow-cyan">
              <div className="w-full h-full bg-[#070b12] rounded-[10px] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-white font-mono">VeriSolv</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono border border-indigo-500/30">
                  MIDNIGHT ZK
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">Confidential Cross-Chain Solvency Engine</p>
            </div>
          </div>

          {/* Persona / Mode Switcher */}
          <div className="flex items-center bg-surface-subtle p-1 rounded-xl border border-surface-border">
            <button
              onClick={() => setActiveTab('prover')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'prover'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Prover Studio</span>
            </button>
            <button
              onClick={() => setActiveTab('protocol')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'protocol'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Protocol Consumer</span>
            </button>
            <button
              onClick={() => setActiveTab('inspector')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'inspector'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Privacy Inspector</span>
            </button>
          </div>

          {/* Network Badges */}
          <div className="hidden md:flex items-center space-x-2 text-xs font-mono">
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-surface border border-surface-border text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Midnight Preprod</span>
            </div>
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-surface border border-surface-border text-slate-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              <span>Base Sepolia</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Prove Solvency <span className="text-gradient-cyan">Without Doxxing Balances</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Generate Zero-Knowledge solvency proofs on Midnight from cross-chain asset holdings. Unlock EVM borrow limits, tenant approvals, and dark pools without revealing dollar amounts.
          </p>
        </div>

        {/* Dashboard Placeholder cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel p-6">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-4">
              <Lock className="w-5 h-5 text-cyan-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Zero Knowledge</h3>
            <p className="mt-1 text-sm text-slate-400">
              Compact circuits verify <code className="text-xs bg-surface-subtle px-1 py-0.5 rounded text-cyan-300">Assets ≥ Threshold</code> locally in your browser. Raw values never leave your device.
            </p>
          </div>

          <div className="glass-panel p-6">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-4">
              <ArrowRightLeft className="w-5 h-5 text-indigo-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Cross-Chain Portability</h3>
            <p className="mt-1 text-sm text-slate-400">
              Published nullifiers relay to Base & Sepolia EVM consumer contracts via VIA Labs messaging protocol.
            </p>
          </div>

          <div className="glass-panel p-6">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-4">
              <Cpu className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Privacy Inspector</h3>
            <p className="mt-1 text-sm text-slate-400">
              Inspect what the blockchain sees versus your private numbers. Cryptographic transparency guaranteed.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-surface-border/40 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <div className="flex items-center space-x-2">
            <span>Built for Midnight Network Hackathon</span>
            <span>•</span>
            <span className="text-indigo-400">Cross-Chain Track</span>
          </div>
          <div className="mt-2 sm:mt-0 flex items-center space-x-4">
            <a href="https://docs.midnight.network/" target="_blank" rel="noreferrer" className="hover:text-slate-300 flex items-center space-x-1">
              <span>Midnight Docs</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
