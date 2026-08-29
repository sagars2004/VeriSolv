import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  ShieldCheck,
  CheckCircle2,
  Copy,
  ArrowRight,
  Zap,
  Lock,
  X,
} from './icons.tsx';
import { MidnightProofResult, SOLVENCY_TIERS } from '../types/index.ts';
import { RelayResponse } from '../lib/relay/client.ts';
import { Badge } from './ui/badge.tsx';
import { Button } from './ui/button.tsx';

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
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#00dcff', '#38bdf8', '#818cf8', '#ffffff'],
      });
    } catch {}
  }, []);

  const tierConfig = SOLVENCY_TIERS[proofResult.tier];
  const [copiedNullifier, setCopiedNullifier] = React.useState(false);

  const handleCopyNullifier = () => {
    navigator.clipboard.writeText(proofResult.nullifier);
    setCopiedNullifier(true);
    setTimeout(() => setCopiedNullifier(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl p-6 sm:p-8 border border-slate-800 bg-slate-950/95 shadow-2xl rounded-xl max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center pb-6 border-b border-slate-800">
          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 mx-auto flex items-center justify-center mb-3">
            <ShieldCheck className="w-6 h-6 text-cyan-400" />
          </div>
          <Badge variant="outline" className="border-cyan-500/40 text-cyan-400 bg-cyan-950/40 text-xs mb-2 font-mono">
            Proof Verified & Relayed
          </Badge>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Solvency Attestation Anchored
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Midnight ledger state committed • Base Sepolia consumer boost unlocked
          </p>
        </div>

        {/* Receipt Details Box */}
        <div className="space-y-4 my-6 text-xs">
          {/* Proven Tier & Threshold */}
          <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-mono block mb-0.5">Proven Tier Level</span>
              <span className="text-base font-bold text-white font-mono">
                {tierConfig.name} (${tierConfig.minThreshold.toLocaleString()}+ Threshold)
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-500 uppercase font-mono block mb-0.5">Privacy Standard</span>
              <span className="text-cyan-400 font-semibold text-xs">Zero-Knowledge</span>
            </div>
          </div>

          {/* Nullifier Commitment */}
          <div className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[10px] uppercase font-mono flex items-center space-x-1">
                <Lock className="w-3 h-3 text-cyan-400 mr-1" />
                <span>Deterministic Nullifier Hash (Replay Shield)</span>
              </span>
              <button
                onClick={handleCopyNullifier}
                className="text-slate-400 hover:text-white transition-colors flex items-center space-x-1 text-[11px] cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                <span>{copiedNullifier ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
            <p className="font-mono text-slate-200 text-xs break-all bg-slate-950 p-2 rounded border border-slate-800 max-w-full">
              {proofResult.nullifier}
            </p>
          </div>

          {/* Cross-chain EVM Receipt Summary */}
          {relayResponse && (
            <div className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2 overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 uppercase font-mono flex items-center space-x-1">
                  <Zap className="w-3 h-3 text-cyan-400 mr-1" />
                  <span>Base Sepolia Cross-Chain Tx</span>
                </span>
                <span className="text-emerald-400 text-[11px] font-bold font-mono">✓ Executed</span>
              </div>
              <p className="text-slate-300 text-xs font-mono break-all bg-slate-950 p-2 rounded border border-slate-800 max-w-full">
                {relayResponse.result.evmTxHash}
              </p>
            </div>
          )}
        </div>

        {/* Modal Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <Button
            variant="outline"
            onClick={onViewInspector}
            className="w-full sm:w-auto border-slate-700 text-slate-300 hover:text-white text-xs font-medium h-9 px-4 rounded-lg cursor-pointer"
          >
            <span>View Privacy Boundary</span>
          </Button>

          <Button
            onClick={onViewProtocol}
            className="w-full sm:w-auto bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs h-9 px-4 rounded-lg cursor-pointer shadow-sm"
          >
            <span>View Unlocked Benefits</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
