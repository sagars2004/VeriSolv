import React from 'react';
import { Wallet, Shield, UserCheck, CheckCircle2, Zap } from './icons.tsx';
import {
  ConnectedEVMWallet,
  DEMO_PROVER_WALLETS,
  switchToBaseSepolia,
  isMetaMaskInstalled,
  BASE_SEPOLIA_CHAIN_ID,
} from '../lib/wallet/evm.ts';
import { ConnectedMidnightWallet } from '../lib/wallet/midnight.ts';
import { Badge } from './ui/badge.tsx';
import { Button } from './ui/button.tsx';

interface WalletBarProps {
  evmWallet: ConnectedEVMWallet;
  midnightWallet: ConnectedMidnightWallet;
  selectedPersonaIndex: number;
  onSelectPersona: (index: number) => void;
  onConnectMetaMask: (forcePrompt?: boolean) => void;
  onDisconnectMetaMask?: () => void;
  onConnectMidnight: () => void;
}

export const WalletBar: React.FC<WalletBarProps> = ({
  evmWallet,
  midnightWallet,
  selectedPersonaIndex,
  onSelectPersona,
  onConnectMetaMask,
  onDisconnectMetaMask,
}) => {
  const isRealMetaMask = !evmWallet.isSimulated;
  const isBaseSepolia = evmWallet.chainId === BASE_SEPOLIA_CHAIN_ID;

  return (
    <div className="p-4 mb-8 rounded-xl border border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        {/* Left: Persona Switcher & Real MetaMask Button */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 text-xs font-medium text-slate-300">
            <UserCheck className="w-4 h-4 text-cyan-400" />
            <span>Prover Profile:</span>
          </div>

          {/* Connect Real MetaMask Button */}
          {!isRealMetaMask ? (
            <Button
              size="sm"
              onClick={() => onConnectMetaMask(true)}
              className="text-xs h-8 px-3.5 font-semibold rounded-lg shadow-sm transition-all cursor-pointer bg-cyan-500 hover:bg-cyan-400 text-black shadow-cyan-500/10"
            >
              <Wallet className="w-3.5 h-3.5 mr-1.5" />
              <span>Connect Real MetaMask</span>
            </Button>
          ) : (
            <div className="flex items-center space-x-1.5">
              <Button
                size="sm"
                onClick={() => onConnectMetaMask(true)}
                title="Click to re-open MetaMask account selection popup"
                className="text-xs h-8 px-3 font-semibold rounded-lg transition-all cursor-pointer bg-emerald-500 hover:bg-emerald-400 text-black border border-emerald-400/80 shadow-sm"
              >
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                <span>MetaMask Connected</span>
              </Button>

              {onDisconnectMetaMask && (
                <button
                  type="button"
                  onClick={onDisconnectMetaMask}
                  title="Disconnect MetaMask and switch back to demo persona"
                  className="text-[11px] text-slate-400 hover:text-rose-400 px-2 py-1 rounded bg-slate-900 border border-slate-800 transition-colors cursor-pointer"
                >
                  Disconnect
                </button>
              )}
            </div>
          )}

          {/* Demo Profiles Dropdown / Buttons */}
          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
            {DEMO_PROVER_WALLETS.map((p, idx) => {
              const isSelected = !isRealMetaMask && selectedPersonaIndex === idx;
              return (
                <button
                  key={p.address}
                  onClick={() => onSelectPersona(idx)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-800 text-cyan-300 border border-slate-700 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-1">
                    <span>{p.name.split(' ')[0]}</span>
                    <span className="text-[10px] font-mono opacity-75 hidden sm:inline">
                      (${p.netSolvencyUsd.toLocaleString()})
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Dual Wallet State Displays */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-start lg:justify-end">
          {/* Wrong Network Warning & Switcher */}
          {isRealMetaMask && !isBaseSepolia && (
            <Button
              size="sm"
              variant="destructive"
              onClick={switchToBaseSepolia}
              className="h-8 text-xs font-semibold rounded-lg cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 mr-1" />
              Switch to Base Sepolia
            </Button>
          )}

          {/* EVM Wallet Card */}
          <div className="flex items-center space-x-2.5 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs">
            <div className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center">
              <Wallet className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-[10px] uppercase font-mono text-slate-400">
                  {isRealMetaMask ? 'MetaMask (Live)' : 'EVM (Base)'}
                </span>
                <span className={`w-1.5 h-1.5 rounded-full ${isRealMetaMask ? 'bg-emerald-400 animate-pulse' : 'bg-emerald-400'}`}></span>
              </div>
              <p className="font-mono text-slate-200 text-[11px] font-semibold truncate max-w-[130px]">
                {evmWallet.address.slice(0, 6)}...{evmWallet.address.slice(-4)} ({evmWallet.balanceEth})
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
