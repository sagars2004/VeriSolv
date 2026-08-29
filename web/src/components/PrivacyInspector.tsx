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
    <div className="space-y-6">
      {/* Header Info Card */}
      <Card className="border-slate-800 bg-slate-950/80 p-6">
        <div className="max-w-3xl">
          <div className="flex items-center space-x-2 mb-3">
            <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 bg-cyan-950/40 text-xs">
              Zero-Knowledge Verification Audit
            </Badge>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-mono">
            Cryptographic Privacy Inspector
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
            Inspect the strict cryptographic boundary enforced by Midnight Network Compact circuits.
            Verify exactly what data stayed strictly private on your device vs what was published publicly.
          </p>
        </div>
      </Card>

      {/* Mode Switcher */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveViewMode('comparison')}
          className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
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
          className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Private Client State */}
          <Card className="border-slate-800 bg-slate-950/80 p-6">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Lock className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white font-mono">
                  Private Client Witness (Kept Secret)
                </h3>
              </div>
              <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 text-[10px]">
                Zero Leakage
              </Badge>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Gross Asset Reserves</span>
                <span className="font-bold text-white text-sm">
                  ${proof.rawPrivateData.balance.toLocaleString()}.00 USD
                </span>
              </div>

              <div className="p-3 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Total Liabilities</span>
                <span className="font-bold text-slate-300 text-sm">
                  ${proof.rawPrivateData.liabilities.toLocaleString()}.00 USD
                </span>
              </div>

              <div className="p-3 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Cryptographic Entropy Salt</span>
                <span className="font-mono text-slate-400 text-[11px] break-all">
                  {proof.rawPrivateData.salt}
                </span>
              </div>

              <div className="p-3 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Prover Signer Address</span>
                <span className="font-mono text-slate-400 text-[11px]">
                  {proof.rawPrivateData.signer}
                </span>
              </div>
            </div>
          </Card>

          {/* Right: Public Ledger State */}
          <Card className="border-slate-800 bg-slate-950/80 p-6">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white font-mono">
                  Public Ledger Commitment
                </h3>
              </div>
              <Badge variant="outline" className="border-slate-700 text-slate-400 text-[10px]">
                On-Chain Public
              </Badge>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Nullifier Shield Hash</span>
                <span className="font-bold text-cyan-400 text-[11px] break-all">
                  {proof.nullifier}
                </span>
              </div>

              <div className="p-3 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Proven Solvency Tier</span>
                <span className="font-bold text-white text-sm">
                  Tier {proof.tier} ({tierConfig ? tierConfig.name : 'Verified'})
                </span>
              </div>

              <div className="p-3 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Midnight Block Height & Tx</span>
                <span className="font-mono text-slate-400 text-[11px] block">
                  Block #{proof.blockHeight} • {proof.txHash.slice(0, 24)}...
                </span>
              </div>

              <div className="p-3 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">ZK-SNARK Proof Envelope</span>
                <span className="font-mono text-slate-400 text-[11px]">
                  {proof.zkProofBytes}
                </span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Circuit Math View */}
      {activeViewMode === 'circuit_math' && (
        <Card className="border-slate-800 bg-slate-950/80 p-6">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white font-mono flex items-center space-x-2">
              <Code2 className="w-4 h-4 text-cyan-400" />
              <span>Midnight Compact Circuit Definition (SolvencyAttestation.compact)</span>
            </h3>
            <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 text-[10px]">
              Compact v0.19
            </Badge>
          </div>

          <pre className="p-4 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto leading-relaxed">
{`pragma language_version >= 0.19;

import CompactStandardLibrary;

export ledger nullifiers: Map<Bytes<32>, Boolean>;
export ledger totalAttestations: Counter;

witness get_private_assertion(): PrivateAssertion;

export circuit proveSolvency(
  tier: Uint<8>,
  minThreshold: Uint<64>
): Bytes<32> {
  // 1. Fetch private witness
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
          className="bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs"
        >
          <span>Return to Prover Studio</span>
          <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );
};
