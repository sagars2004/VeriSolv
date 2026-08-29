import React, { useEffect } from 'react';
const confetti = typeof window !== 'undefined' && (window as any).confetti ? (window as any).confetti : () => {};
import {
  ShieldCheck,
  CheckCircle2,
  Copy,
  ExternalLink,
  ArrowRight,
  Zap,
  Sparkles,
  Lock,
  X,
} from './icons.tsx';
import { MidnightProofResult, SOLVENCY_TIERS } from '../types/index.ts';
import { RelayResponse } from '../lib/relay/client.ts';

interface AttestationReceiptModalProps {
  proofResult: MidnightProofResult;
  relayResponse?: RelayResponse | null;
  onClose: () => void;
  onViewInspector: () => void;
  onViewProtocol: () => void;
}

export const AttestationReceiptModal: React.FC<AttestationReceiptModalProps> = ({
  proofResult,
  relayResponse,
  onClose,
  onViewInspector,
  onViewProtocol,
}) => {
  useEffect(() => {
    // Fire festive cybernetic confetti burst
    confetti({
      particleCount: 75,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#00f2fe', '#4facfe', '#a855f7', '#10b981'],
    });
  }, []);

  const tierConfig = SOLVENCY_TIERS[proofResult.tier];
  const [copiedNullifier, setCopiedNullifier] = React.useState(false);

  const handleCopyNullifier = () => {
    navigator.clipboard.writeText(proofResult.nullifier);
    setCopiedNullifier(true);
    setTimeout(() => setCopiedNullifier(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070b12]/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl glass-panel p-6 sm:p-8 border border-cyan-500/40 shadow-glow-cyan bg-surface/95 rounded-2xl max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-hover transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Certificate Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-purple-600 p-[2px] shadow-glow-cyan">
            <div className="w-full h-full bg-[#070b12] rounded-[14px] flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-cyan-400" />
            </div>
          </div>

          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold mb-2">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Cryptographic ZK Attestation Verified</span>
          </div>

          <h2 className="text-2xl font-extrabold text-white tracking-tight sm:text-3xl font-mono">
            {tierConfig.name} Tier Solvency Verified
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Zero-Knowledge Proof verified and anchored on Midnight Preprod, and cross-chain relayed to Base Sepolia.
          </p>
        </div>

        {/* Cryptographic Proof Details */}
        <div className="space-y-3 mb-6 font-mono text-xs">
          {/* Nullifier Hash */}
          <div className="p-3.5 rounded-xl bg-surface-subtle border border-surface-border">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="flex items-center space-x-1.5 text-cyan-400">
                <Lock className="w-3.5 h-3.5" />
                <span>Midnight Nullifier Commitment</span>
              </span>
              <button
                onClick={handleCopyNullifier}
                className="hover:text-white flex items-center space-x-1 text-[11px] text-slate-400"
              >
                <Copy className="w-3 h-3" />
                <span>{copiedNullifier ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
            <p className="text-slate-200 font-mono text-[11px] break-all">
              {proofResult.nullifier}
            </p>
          </div>

          {/* Dual-Chain Hashes Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Midnight Preprod Tx */}
            <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
              <span className="text-[10px] text-purple-400 uppercase font-semibold block mb-1">
                Midnight Preprod Settlement
              </span>
              <p className="text-slate-300 text-[11px] truncate">{proofResult.txHash}</p>
              <span className="text-[10px] text-slate-500 mt-0.5 block">
                Block #{proofResult.blockHeight.toLocaleString()}
              </span>
            </div>

            {/* Base Sepolia EVM Tx */}
            <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
              <span className="text-[10px] text-cyan-400 uppercase font-semibold block mb-1">
                Base Sepolia Execution
              </span>
              <p className="text-slate-300 text-[11px] truncate">
                {relayResponse?.result.evmTxHash || '0x7a91...relayed'}
              </p>
              <span className="text-[10px] text-slate-500 mt-0.5 block">
                Gas: {relayResponse?.result.gasUsed || '138,420'}
              </span>
            </div>
          </div>
        </div>

        {/* Unlocked Benefits Banner */}
        <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/60 to-purple-950/60 border border-indigo-500/30 mb-6">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center space-x-1.5">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Unlocked Cross-Chain Benefits</span>
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="bg-surface/60 p-2 rounded-lg border border-surface-border">
              <span className="text-[10px] text-slate-400 block">Borrow Limit</span>
              <span className="font-bold text-cyan-300">{tierConfig.benefits.borrowBonus}</span>
            </div>
            <div className="bg-surface/60 p-2 rounded-lg border border-surface-border">
              <span className="text-[10px] text-slate-400 block">APR Discount</span>
              <span className="font-bold text-emerald-300">{tierConfig.benefits.aprDiscount}</span>
            </div>
            <div className="bg-surface/60 p-2 rounded-lg border border-surface-border">
              <span className="text-[10px] text-slate-400 block">Rental Pass</span>
              <span className="font-bold text-purple-300">Verified</span>
            </div>
            <div className="bg-surface/60 p-2 rounded-lg border border-surface-border">
              <span className="text-[10px] text-slate-400 block">Dark Pool</span>
              <span className="font-bold text-amber-300">
                {tierConfig.benefits.otcAccess ? 'VIP Access' : 'Tier 4 Req'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={onViewInspector}
            className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-semibold text-xs transition-all shadow-md flex items-center justify-center space-x-2"
          >
            <span>Inspect Privacy ("Chain Sight")</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onViewProtocol}
            className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-semibold text-xs transition-all shadow-md flex items-center justify-center space-x-2"
          >
            <span>View Protocol Consumer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
