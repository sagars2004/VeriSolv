import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  Globe,
  ShieldCheck,
  Code2,
  FileSearch,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Info,
} from './icons.tsx';
import { MidnightProofResult, SOLVENCY_TIERS } from '../types/index.ts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card.tsx';
import { Badge } from './ui/badge.tsx';
import { Button } from './ui/button.tsx';

interface PrivacyInspectorProps {
  latestProof?: MidnightProofResult | null;
  onNavigateToProver: () => void;
}

export const PrivacyInspector: React.FC<PrivacyInspectorProps> = ({
  latestProof,
  onNavigateToProver,
}) => {
  const [activeViewMode, setActiveViewMode] = useState<'comparison' | 'circuit_math'>('comparison');
  const [isCensored, setIsCensored] = useState<boolean>(true);

  const proof = latestProof || null;
  const tierConfig = proof ? SOLVENCY_TIERS[proof.tier as 1 | 2 | 3 | 4] : null;

  // Masking helpers for sensitive data
  const maskSalt = (salt: string) => {
    if (!isCensored) return salt;
    return `${salt.slice(0, 6)}••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••`;
  };

  const maskAddress = (address: string) => {
    if (!isCensored) return address;
    return `${address.slice(0, 6)}••••••••••••••••••••••••••••••••••••${address.slice(-4)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header Info Card */}
      <Card className="border-slate-800 bg-slate-950/80 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex items-center space-x-2 mb-2">
              <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 bg-cyan-950/40 text-xs font-mono">
                Zero-Knowledge Verification Audit
              </Badge>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Cryptographic Privacy Inspector
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed">
              Inspect the strict cryptographic boundary enforced by Midnight Network Compact circuits.
              Verify exactly what data stayed strictly private on your device vs what was published publicly.
            </p>
          </div>

          {/* Privacy Censorship Toggle Button */}
          {proof && (
            <button
              type="button"
              onClick={() => setIsCensored(!isCensored)}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                isCensored
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/40 shadow-sm'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-300 hover:bg-amber-900/40'
              }`}
            >
              {isCensored ? (
                <>
                  <EyeOff className="w-4 h-4 text-emerald-400" />
                  <span>Secrets Censored (Safe View)</span>
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4 text-amber-400" />
                  <span>Revealing Private Sandbox Data</span>
                </>
              )}
            </button>
          )}
        </div>
      </Card>

      {/* Mode Switcher */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveViewMode('comparison')}
          className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeViewMode === 'comparison'
              ? 'bg-cyan-500 text-black shadow-sm'
              : 'text-slate-400 hover:text-slate-200 bg-slate-900/50'
          }`}
        >
          <FileSearch className="w-3.5 h-3.5" />
          <span>Side-by-Side Ledger Comparison</span>
        </button>

        <button
          onClick={() => setActiveViewMode('circuit_math')}
          className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeViewMode === 'circuit_math'
              ? 'bg-cyan-500 text-black shadow-sm'
              : 'text-slate-400 hover:text-slate-200 bg-slate-900/50'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Compact Circuit Logic</span>
        </button>
      </div>

      {/* Comparison View */}
      {activeViewMode === 'comparison' && (
        !proof ? (
          <Card className="border-slate-800 bg-slate-950/80 p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 mx-auto flex items-center justify-center mb-3">
              <Lock className="w-6 h-6 text-slate-500" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">
              No Solvency Attestation Generated In This Session
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto mb-6 leading-relaxed">
              Generate a zero-knowledge solvency proof in the Prover Studio first. Once generated, this inspector will perform a live side-by-side audit of your private witness data vs what was recorded on the Midnight ledger.
            </p>
            <Button
              onClick={onNavigateToProver}
              className="bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs h-9 px-5 rounded-lg cursor-pointer"
            >
              <span>Go to Prover Studio</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Private Client State */}
          <Card className="border-slate-800 bg-slate-950/80 p-6 overflow-hidden">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Lock className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">
                  Private Client Witness (Kept Secret)
                </h3>
              </div>
              <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 text-[10px] font-mono">
                Zero Leakage
              </Badge>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase font-mono mb-0.5">Gross Asset Reserves</span>
                <span className="font-bold text-white text-sm font-mono">
                  ${proof.rawPrivateData.balance.toLocaleString()}.00 USD
                </span>
                <span className="text-[10px] text-emerald-400 block mt-0.5 font-mono">
                  ✓ Kept locally on client device
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase font-mono mb-0.5">Total Liabilities</span>
                <span className="font-bold text-slate-300 text-sm font-mono">
                  ${proof.rawPrivateData.liabilities.toLocaleString()}.00 USD
                </span>
                <span className="text-[10px] text-emerald-400 block mt-0.5 font-mono">
                  ✓ Never broadcast to public networks
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 overflow-hidden">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-slate-500 uppercase font-mono">Cryptographic Entropy Salt</span>
                  {isCensored && (
                    <span className="text-[10px] text-emerald-400 font-mono">Censored</span>
                  )}
                </div>
                <p className="font-mono text-slate-400 text-[11px] break-all leading-relaxed bg-slate-950 p-2 rounded border border-slate-800/80 max-w-full">
                  {maskSalt(proof.rawPrivateData.salt)}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 overflow-hidden">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-slate-500 uppercase font-mono">Prover Signer Address</span>
                  {isCensored && (
                    <span className="text-[10px] text-emerald-400 font-mono">Masked</span>
                  )}
                </div>
                <p className="font-mono text-slate-400 text-[11px] break-all bg-slate-950 p-2 rounded border border-slate-800/80 max-w-full">
                  {maskAddress(proof.rawPrivateData.signer)}
                </p>
              </div>
            </div>
          </Card>

          {/* Right: Public Ledger State */}
          <Card className="border-slate-800 bg-slate-950/80 p-6 overflow-hidden">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">
                  Public Ledger Commitment
                </h3>
              </div>
              <Badge variant="outline" className="border-slate-700 text-slate-400 text-[10px] font-mono">
                On-Chain Public
              </Badge>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 overflow-hidden">
                <span className="text-[10px] text-slate-500 block uppercase font-mono mb-1">Nullifier Shield Hash</span>
                <p className="font-bold text-cyan-400 text-[11px] font-mono break-all leading-relaxed bg-slate-950 p-2 rounded border border-slate-800/80 max-w-full">
                  {proof.nullifier}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase font-mono mb-0.5">Proven Solvency Tier</span>
                <span className="font-bold text-white text-sm font-mono">
                  Tier {proof.tier} ({tierConfig ? tierConfig.name : 'Verified'})
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
                  Guarantees net reserve ≥ ${tierConfig?.minThreshold.toLocaleString()}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 overflow-hidden">
                <span className="text-[10px] text-slate-500 block uppercase font-mono mb-0.5">Midnight Block Height & Tx</span>
                <p className="font-mono text-slate-300 text-[11px] break-all">
                  Block #{proof.blockHeight} • <span className="text-slate-400">{proof.txHash}</span>
                </p>
              </div>

              {/* ZK-SNARK Proof Envelope with proper break-all and overflow containment */}
              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 overflow-hidden">
                <span className="text-[10px] text-slate-500 block uppercase font-mono mb-1">ZK-SNARK Proof Envelope</span>
                <div className="font-mono text-slate-400 text-[11px] break-all leading-relaxed bg-slate-950 p-2 rounded border border-slate-800/80 max-w-full max-h-24 overflow-y-auto">
                  {proof.zkProofBytes}
                </div>
              </div>
            </div>
          </Card>
        </div>
        )
      )}

      {/* Circuit Math View */}
      {activeViewMode === 'circuit_math' && (
        <Card className="border-slate-800 bg-slate-950/80 p-6 overflow-hidden">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Code2 className="w-4 h-4 text-cyan-400" />
              <span>Midnight Compact Circuit Definition (SolvencyAttestation.compact)</span>
            </h3>
            <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 text-[10px] font-mono">
              Compact v0.19
            </Badge>
          </div>

          <pre className="p-4 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto max-w-full leading-relaxed">
{`pragma language_version >= 0.19;

import CompactStandardLibrary;

export ledger nullifiers: Map<Bytes<32>, Boolean>;
export ledger totalAttestations: Counter;

witness get_private_assertion(): PrivateAssertion;

export circuit proveSolvency(
  tier: Uint<8>,
  minThreshold: Uint<64>
): Bytes<32> {
  // 1. Fetch private witness (kept locally in client memory)
  const assertion = get_private_assertion();
  
  // 2. Enforce solvency constraint in zero-knowledge
  assert (assertion.grossAssets - assertion.liabilities) >= minThreshold;
  
  // 3. Compute deterministic nullifier
  const nullifier = keccak256(assertion.user, assertion.salt, tier);
  
  // 4. Double-spend / replay protection on ledger
  assert !nullifiers.member(nullifier);
  nullifiers.insert(nullifier, true);
  totalAttestations.increment(1);
  
  return nullifier;
}`}
          </pre>
        </Card>
      )}

      <div className="flex justify-end">
        <Button
          onClick={onNavigateToProver}
          className="bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs h-9 px-4 rounded-lg cursor-pointer"
        >
          <span>Return to Prover Studio</span>
          <ArrowRight className="w-4 h-4 ml-1.5" />
        </Button>
      </div>
    </div>
  );
};
