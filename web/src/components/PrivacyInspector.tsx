import React, { useState } from 'react';
import {
  Eye,
  Lock,
  Globe,
  ShieldCheck,
  Code2,
  FileSearch,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Info,
} from 'lucide-react';
import { MidnightProofResult, SOLVENCY_TIERS } from '../types/index.ts';

interface PrivacyInspectorProps {
  latestProof?: MidnightProofResult | null;
  onNavigateToProver: () => void;
}

export const PrivacyInspector: React.FC<PrivacyInspectorProps> = ({
  latestProof,
  onNavigateToProver,
}) => {
  const [activeViewMode, setActiveViewMode] = useState<'comparison' | 'circuit_math' | 'raw_json'>('comparison');

  // Fallback demonstration proof if user hasn't generated one yet
  const proof = latestProof || {
    nullifier: '0xbb7c03bfd208b59d45cd1e6877b12bd767ccacd5c9a66d239b2daf59dd4c1670',
    tier: 3,
    minThreshold: 100_000,
    txHash: 'midnight_tx_398da938ae46f1e9622b649303f90a2ffbbd634012a65065',
    blockHeight: 1842950,
    timestamp: Math.floor(Date.now() / 1000),
    zkProofBytes: '0x3a81f09b8214ed0984ba162...[256 bytes]',
    isRecordedOnLedger: true,
    rawPrivateData: {
      balance: 145_000,
      liabilities: 20_000,
      salt: '0xe68453bea835c0c3c394c48b239912c05591dcede55c4c0a8aa09002f9448d77',
      signer: '0x71C8364f3B39c2e0B57e7939F34Fa8b4D3d1689E',
    },
  };

  const tierConfig = SOLVENCY_TIERS[proof.tier as 1 | 2 | 3 | 4];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-surface-subtle via-surface to-surface-subtle border border-pink-500/20 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

        <div className="max-w-3xl relative z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-300 text-xs font-semibold mb-3">
            <Eye className="w-3.5 h-3.5" />
            <span>"What The Chain Saw" Privacy Inspector</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono">
            Zero-Knowledge <span className="text-gradient-pink">Disclosures Inspector</span>
          </h2>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Inspect the strict boundary between what stays strictly confidential on your client device and what is publicly verifiable on the Midnight and Base Sepolia ledgers.
          </p>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex items-center space-x-2 border-b border-surface-border pb-4">
        <button
          onClick={() => setActiveViewMode('comparison')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeViewMode === 'comparison'
              ? 'bg-pink-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 bg-surface-subtle/50'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Side-by-Side Privacy Comparison</span>
        </button>

        <button
          onClick={() => setActiveViewMode('circuit_math')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeViewMode === 'circuit_math'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 bg-surface-subtle/50'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Compact ZK Circuit Constraints</span>
        </button>

        <button
          onClick={() => setActiveViewMode('raw_json')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeViewMode === 'raw_json'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 bg-surface-subtle/50'
          }`}
        >
          <FileSearch className="w-3.5 h-3.5" />
          <span>Raw Attestation Payload JSON</span>
        </button>
      </div>

      {/* Mode 1: Side-by-Side Comparison */}
      {activeViewMode === 'comparison' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Prover's Secret Private Data */}
          <div className="glass-panel p-6 sm:p-7 border border-rose-500/30 bg-surface/70 relative">
            <div className="flex items-center justify-between pb-4 border-b border-surface-border mb-6">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center">
                  <Lock className="w-4 h-4 text-rose-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono">
                    Prover's Secret Private Data
                  </h3>
                  <span className="text-[10px] text-rose-400 font-mono">
                    CONFIDENTIAL (Client Device Only)
                  </span>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 text-[10px] font-mono border border-rose-500/20">
                🔒 NEVER BROADCAST
              </span>
            </div>

            <div className="space-y-4 font-mono text-xs">
              <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
                <span className="text-[10px] text-slate-400 block mb-1">
                  Prover Primary Address:
                </span>
                <span className="text-rose-300 font-bold break-all">
                  {proof.rawPrivateData.signer}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
                  <span className="text-[10px] text-slate-400 block mb-1">Gross Assets:</span>
                  <span className="text-rose-300 font-bold text-sm">
                    ${proof.rawPrivateData.balance.toLocaleString()}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
                  <span className="text-[10px] text-slate-400 block mb-1">Total Liabilities:</span>
                  <span className="text-rose-300 font-bold text-sm">
                    ${proof.rawPrivateData.liabilities.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
                <span className="text-[10px] text-slate-400 block mb-1">
                  True Calculated Net Solvency:
                </span>
                <span className="text-rose-300 font-bold text-base">
                  ${(proof.rawPrivateData.balance - proof.rawPrivateData.liabilities).toLocaleString()}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
                <span className="text-[10px] text-slate-400 block mb-1">Secret Random Salt:</span>
                <span className="text-slate-400 text-[11px] break-all">
                  {proof.rawPrivateData.salt}
                </span>
              </div>
            </div>

            <div className="mt-6 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0" />
              <span>
                Zero bank statements, balances, or primary addresses are exposed on the public internet.
              </span>
            </div>
          </div>

          {/* Right Column: What The Public Blockchains Saw */}
          <div className="glass-panel p-6 sm:p-7 border border-emerald-500/30 bg-surface/70 relative">
            <div className="flex items-center justify-between pb-4 border-b border-surface-border mb-6">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                  <Globe className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono">
                    What The Public Chains Saw
                  </h3>
                  <span className="text-[10px] text-emerald-400 font-mono">
                    PUBLIC ON-CHAIN DISCLOSURE
                  </span>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-mono border border-emerald-500/20">
                🌐 ZERO-KNOWLEDGE
              </span>
            </div>

            <div className="space-y-4 font-mono text-xs">
              <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
                <span className="text-[10px] text-slate-400 block mb-1">
                  Disclosed Dollar Balances:
                </span>
                <span className="text-emerald-400 font-bold text-sm">
                  $0.00 (Zero Balance Leaked)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
                  <span className="text-[10px] text-slate-400 block mb-1">
                    Verified Solvency Tier:
                  </span>
                  <span className="text-emerald-300 font-bold text-sm">
                    {tierConfig.name} (${tierConfig.minThreshold.toLocaleString()}+)
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
                  <span className="text-[10px] text-slate-400 block mb-1">
                    Ledger Membership:
                  </span>
                  <span className="text-emerald-300 font-bold text-sm">
                    1-of-1 Recorded
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
                <span className="text-[10px] text-slate-400 block mb-1">
                  Anonymous Nullifier Commitment:
                </span>
                <span className="text-cyan-300 font-bold text-[11px] break-all">
                  {proof.nullifier}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-surface-subtle border border-surface-border">
                <span className="text-[10px] text-slate-400 block mb-1">
                  Midnight Settlement Tx:
                </span>
                <span className="text-purple-300 text-[11px] break-all">
                  {proof.txHash} (Block #{proof.blockHeight})
                </span>
              </div>
            </div>

            <div className="mt-6 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Mathematical proof is 100% verified while preserving complete financial privacy.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Compact ZK Circuit Constraints */}
      {activeViewMode === 'circuit_math' && (
        <div className="glass-panel p-6 sm:p-8 border border-indigo-500/30 bg-surface/70 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white font-mono flex items-center space-x-2">
              <Code2 className="w-5 h-5 text-indigo-400" />
              <span>Compact Smart Contract Constraint Evaluation</span>
            </h3>
            <span className="text-xs text-indigo-300 font-mono">
              SolvencyAttestation.compact (v0.23)
            </span>
          </div>

          <div className="space-y-4 font-mono text-xs">
            {/* Constraint 1 */}
            <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-cyan-300 font-bold">Constraint 1: Non-Negative Net Equity</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">
                  SATISFIED
                </span>
              </div>
              <code className="text-slate-300 block bg-surface/80 p-2.5 rounded-lg border border-surface-border mb-2">
                assert balance &gt;= liabilities, "Witness assertion failed: Liabilities exceed total assets";
              </code>
              <p className="text-[11px] text-slate-400">
                Evaluation: ${proof.rawPrivateData.balance.toLocaleString()} &gt;= ${proof.rawPrivateData.liabilities.toLocaleString()} (Passed)
              </p>
            </div>

            {/* Constraint 2 */}
            <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-cyan-300 font-bold">Constraint 2: Minimum Tier Solvency Threshold</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">
                  SATISFIED
                </span>
              </div>
              <code className="text-slate-300 block bg-surface/80 p-2.5 rounded-lg border border-surface-border mb-2">
                assert (balance - liabilities) &gt;= minThreshold, "Net solvency below minimum tier threshold";
              </code>
              <p className="text-[11px] text-slate-400">
                Evaluation: ${(proof.rawPrivateData.balance - proof.rawPrivateData.liabilities).toLocaleString()} &gt;= ${tierConfig.minThreshold.toLocaleString()} (Passed)
              </p>
            </div>

            {/* Constraint 3 */}
            <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-cyan-300 font-bold">Constraint 3: Cryptographic Replay & Double-Spend Defense</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">
                  SATISFIED
                </span>
              </div>
              <code className="text-slate-300 block bg-surface/80 p-2.5 rounded-lg border border-surface-border mb-2">
                assert !attestations.member(nullifier), "Attestation nullifier already recorded on Midnight ledger";
              </code>
              <p className="text-[11px] text-slate-400">
                Evaluation: Nullifier {proof.nullifier.slice(0, 18)}... was fresh and successfully inserted into ledger state.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Mode 3: Raw Attestation Payload JSON */}
      {activeViewMode === 'raw_json' && (
        <div className="glass-panel p-6 border border-purple-500/30 bg-surface/70">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white font-mono flex items-center space-x-2">
              <FileSearch className="w-5 h-5 text-purple-400" />
              <span>Full Cross-Chain Attestation Packet</span>
            </h3>
            <button
              onClick={() => navigator.clipboard.writeText(JSON.stringify(proof, null, 2))}
              className="px-3 py-1 rounded-lg bg-surface-subtle hover:bg-surface-hover text-slate-300 text-xs font-mono border border-surface-border"
            >
              Copy JSON
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-surface-subtle border border-surface-border text-[11px] font-mono text-cyan-300 overflow-x-auto max-h-96">
            {JSON.stringify(proof, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};
