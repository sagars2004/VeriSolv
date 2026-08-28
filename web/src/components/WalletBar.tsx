import React from 'react';
import { Wallet, Shield, CheckCircle2, UserCheck, ChevronDown } from 'lucide-react';
import { ConnectedEVMWallet, DEMO_PROVER_WALLETS } from '../lib/wallet/evm.ts';
import { ConnectedMidnightWallet } from '../lib/wallet/midnight.ts';

interface WalletBarProps {
  evmWallet: ConnectedEVMWallet;
  midnightWallet: ConnectedMidnightWallet;
  selectedPersonaIndex: number;
  onSelectPersona: (index: number) => void;
  onConnectMetaMask: () => void;
  onConnectMidnight: () => void;
}

export const WalletBar: React.FC<WalletBarProps> = ({
  evmWallet,
  midnightWallet,
  selectedPersonaIndex,
  onSelectPersona,
  onConnectMetaMask,
  onConnectMidnight,
}) => {
  return (
    <div className="glass-panel p-4 mb-8 border border-surface-border/80 bg-surface/50">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        {/* Left: Persona Switcher Selector */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-300">
            <UserCheck className="w-4 h-4 text-cyan-400" />
            <span>Select Prover Persona:</span>
          </div>

          <div className="flex items-center gap-1.5 bg-surface-subtle p-1 rounded-xl border border-surface-border">
            {DEMO_PROVER_WALLETS.map((p, idx) => (
              <button
                key={p.address}
                onClick={() => onSelectPersona(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  selectedPersonaIndex === idx
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-surface-hover/60'
                }`}
              >
                <div className="flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                  <span className="font-mono">{p.name.split(' ')[0]}</span>
                  <span className="text-[10px] text-slate-500 hidden sm:inline">
                    (${p.netSolvencyUsd.toLocaleString()})
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Dual Wallet State Displays */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-start lg:justify-end">
          {/* EVM Wallet Card */}
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-surface-subtle border border-surface-border text-xs">
            <div className="w-6 h-6 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
              <Wallet className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-[10px] uppercase font-mono text-indigo-300">EVM (Base)</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              </div>
              <p className="font-mono text-slate-200 text-[11px] font-semibold truncate max-w-[120px]">
                {evmWallet.address.slice(0, 6)}...{evmWallet.address.slice(-4)}
              </p>
            </div>
          </div>

          {/* Midnight Lace Card */}
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-surface-subtle border border-surface-border text-xs">
            <div className="w-6 h-6 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-[10px] uppercase font-mono text-purple-300">Midnight Preprod</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              </div>
              <p className="font-mono text-slate-200 text-[11px] font-semibold truncate max-w-[120px]">
                {midnightWallet.address.slice(0, 8)}...{midnightWallet.address.slice(-4)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
