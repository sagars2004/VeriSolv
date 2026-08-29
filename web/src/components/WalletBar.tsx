import React from 'react';
import { Wallet, Shield, UserCheck } from './icons.tsx';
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
}) => {
  return (
    <div className="p-4 mb-8 rounded-xl border border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        {/* Left: Persona Switcher Selector */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-300 font-mono">
            <UserCheck className="w-4 h-4 text-cyan-400" />
            <span>Select Prover Profile:</span>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
            {DEMO_PROVER_WALLETS.map((p, idx) => (
              <button
                key={p.address}
                onClick={() => onSelectPersona(idx)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium font-mono transition-all ${
                  selectedPersonaIndex === idx
                    ? 'bg-cyan-500 text-black font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center space-x-1.5">
                  <span className="font-mono">{p.name.split(' ')[0]}</span>
                  <span className="text-[10px] opacity-75">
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
          <div className="flex items-center space-x-2.5 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs">
            <div className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center">
              <Wallet className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-[10px] uppercase font-mono text-slate-400">EVM (Base)</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              </div>
              <p className="font-mono text-slate-200 text-[11px] font-semibold truncate max-w-[120px]">
                {evmWallet.address.slice(0, 6)}...{evmWallet.address.slice(-4)}
              </p>
            </div>
          </div>

          {/* Midnight Card */}
          <div className="flex items-center space-x-2.5 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs">
            <div className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-[10px] uppercase font-mono text-slate-400">Midnight Preprod</span>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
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
