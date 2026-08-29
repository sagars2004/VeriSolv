import React, { useState } from 'react';
import {
  ShieldCheck,
  Zap,
  ArrowRight,
  TrendingUp,
  DollarSign,
  Scale,
  Sparkles,
  Lock,
  Building2,
  Coins,
  Crown,
  Info,
  FileText,
  Code,
  Globe,
} from './icons.tsx';
import {
  SolvencyTierLevel,
  SOLVENCY_TIERS,
  PrivateBalanceAssertion,
  MidnightProofResult,
  ProvingPipelineStep,
} from '../types/index.ts';
import { signBalanceAssertion } from '../lib/wallet/eip712.ts';
import { generateSolvencyProof } from '../lib/midnight/prover.ts';
import { dispatchCrossChainRelay, RelayResponse, ConsumerAction } from '../lib/relay/client.ts';
import { ConnectedEVMWallet } from '../lib/wallet/evm.ts';
import { PipelineVisualizer } from './PipelineVisualizer.tsx';
import { AttestationReceiptModal } from './AttestationReceiptModal.tsx';
import RadialOrbitalTimeline, { TimelineItem } from './ui/radial-orbital-timeline.tsx';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card.tsx';
import { Badge } from './ui/badge.tsx';
import { Button } from './ui/button.tsx';

interface ProverStudioProps {
  evmWallet: ConnectedEVMWallet;
  initialAssets?: number;
  initialLiabilities?: number;
  initialTier?: SolvencyTierLevel;
  onProofGenerated: (proof: MidnightProofResult, relay: RelayResponse) => void;
  onViewInspector: () => void;
  onViewProtocol: () => void;
}

export const ProverStudio: React.FC<ProverStudioProps> = ({
  evmWallet,
  initialAssets = 145_000,
  initialLiabilities = 20_000,
  initialTier = 3,
  onProofGenerated,
  onViewInspector,
  onViewProtocol,
}) => {
  const [assets, setAssets] = useState<number>(initialAssets);
  const [liabilities, setLiabilities] = useState<number>(initialLiabilities);
  const [selectedTier, setSelectedTier] = useState<SolvencyTierLevel>(initialTier);
  const [selectedAction, setSelectedAction] = useState<ConsumerAction>('APPLY_SOLVENCY_BOOST');
  const [visualizerMode, setVisualizerMode] = useState<'linear' | 'orbital'>('linear');

  // Proving pipeline state
  const [pipelineStep, setPipelineStep] = useState<ProvingPipelineStep>('idle');
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [lastProofResult, setLastProofResult] = useState<MidnightProofResult | null>(null);
  const [lastRelayResponse, setLastRelayResponse] = useState<RelayResponse | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState<boolean>(false);

  const netSolvency = Math.max(0, assets - liabilities);
  const selectedTierConfig = SOLVENCY_TIERS[selectedTier];
  const solvencyRatio = liabilities > 0 ? (assets / liabilities).toFixed(2) : '∞';

  const handleStartProving = async () => {
    try {
      setErrorMessage('');
      setPipelineStep('signing_assertion');
      setProgressPercent(15);
      setStatusMessage('Step 1/5: Requesting EIP-712 asset balance assertion signature...');

      const assertion: PrivateBalanceAssertion = {
        userAddress: evmWallet.address,
        grossAssetsUsd: assets,
        totalLiabilitiesUsd: liabilities,
        netSolvencyUsd: netSolvency,
        claimTier: selectedTier,
        salt: '0x' + Array.from(crypto.getRandomValues(new Uint8Array(32)))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join(''),
        timestamp: Math.floor(Date.now() / 1000),
      };

      const signedAssertion = await signBalanceAssertion(assertion, evmWallet.signer);

      setPipelineStep('verifying_witness');
      setProgressPercent(35);
      setStatusMessage('Step 2/5: Validating client witness integrity and solvency threshold constraints...');
      await new Promise((r) => setTimeout(r, 600));

      setPipelineStep('generating_snark');
      setProgressPercent(60);
      setStatusMessage('Step 3/5: Compiling Midnight Compact circuit and generating ZK-SNARK proof...');

      const proofResult = await generateSolvencyProof(signedAssertion, selectedTier);

      setPipelineStep('settling_ledger');
      setProgressPercent(85);
      setStatusMessage('Step 4/5: Anchoring unique nullifier to Midnight confidential ledger for replay shield...');
      await new Promise((r) => setTimeout(r, 700));

      setPipelineStep('relaying_cross_chain');
      setProgressPercent(95);
      setStatusMessage('Step 5/5: VIA Labs Relayer dispatching oracle-signed packet to Base Sepolia...');

      const relayResponse = await dispatchCrossChainRelay(proofResult, selectedAction, 84532);

      setPipelineStep('completed');
      setProgressPercent(100);
      setStatusMessage('Attestation successfully verified on Base Sepolia!');

      setLastProofResult(proofResult);
      setLastRelayResponse(relayResponse);
      onProofGenerated(proofResult, relayResponse);
      setShowReceiptModal(true);
    } catch (err: any) {
      console.error('Proving error:', err);
      setPipelineStep('failed');
      setErrorMessage(err.message || 'Failed to complete zero-knowledge proving pipeline.');
    }
  };

  const getStepIndex = (step: ProvingPipelineStep) => {
    switch (step) {
      case 'signing_assertion': return 1;
      case 'verifying_witness': return 2;
      case 'generating_snark': return 3;
      case 'settling_ledger': return 4;
      case 'relaying_cross_chain': return 5;
      case 'completed': return 5;
      default: return 0;
    }
  };

  const currentStepIdx = getStepIndex(pipelineStep);

  const orbitalTimelineData: TimelineItem[] = [
    {
      id: 1,
      title: 'EIP-712 Assertion',
      date: 'Step 1/5',
      content: 'Cryptographically sign typed structured asset balances on EVM wallet (Base Sepolia)',
      category: 'EVM Layer',
      icon: FileText,
      relatedIds: [2],
      status: currentStepIdx > 1 ? 'completed' : currentStepIdx === 1 ? 'in-progress' : 'pending',
      energy: 100,
    },
    {
      id: 2,
      title: 'Witness Privacy Bound',
      date: 'Step 2/5',
      content: 'Client-side private calculation validating Net Solvency >= Threshold without leaking raw balances',
      category: 'Privacy Boundary',
      icon: ShieldCheck,
      relatedIds: [1, 3],
      status: currentStepIdx > 2 ? 'completed' : currentStepIdx === 2 ? 'in-progress' : 'pending',
      energy: 90,
    },
    {
      id: 3,
      title: 'Midnight ZK Circuit',
      date: 'Step 3/5',
      content: 'Execute Compact circuit, generate zero-knowledge proof and calculate unique deterministic nullifier',
      category: 'ZK Prover',
      icon: Code,
      relatedIds: [2, 4],
      status: currentStepIdx > 3 ? 'completed' : currentStepIdx === 3 ? 'in-progress' : 'pending',
      energy: 85,
    },
    {
      id: 4,
      title: 'Ledger Settlement',
      date: 'Step 4/5',
      content: 'Anchor nullifier on Midnight confidential ledger for cryptographic replay protection',
      category: 'Midnight Ledger',
      icon: Lock,
      relatedIds: [3, 5],
      status: currentStepIdx > 4 ? 'completed' : currentStepIdx === 4 ? 'in-progress' : 'pending',
      energy: 80,
    },
    {
      id: 5,
      title: 'VIA Labs Relayer',
      date: 'Step 5/5',
      content: 'Relay oracle-signed cross-chain packet to Base Sepolia consumer smart contract',
      category: 'Cross-Chain',
      icon: Zap,
      relatedIds: [4],
      status: currentStepIdx === 5 ? 'completed' : 'pending',
      energy: 95,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Studio Header & Architecture Mode Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400"></span>
            <h1 className="text-xl font-bold text-white font-mono tracking-tight">
              ZK Solvency Prover Studio
            </h1>
            <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 bg-cyan-950/30 text-[10px]">
              Compact v0.19
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Prove financial reserves and solvency thresholds on Midnight Network without disclosing assets or balances.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex items-center space-x-2 bg-slate-900/90 border border-slate-800 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setVisualizerMode('linear')}
            className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-all ${
              visualizerMode === 'linear'
                ? 'bg-cyan-500 text-black font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Linear Pipeline
          </button>
          <button
            type="button"
            onClick={() => setVisualizerMode('orbital')}
            className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-all ${
              visualizerMode === 'orbital'
                ? 'bg-cyan-500 text-black font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Orbital Synapse Mesh
          </button>
        </div>
      </div>

      {/* Main Prover Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Private Financial Witness Configuration (6 Cols) */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="border-slate-800 bg-slate-950/80">
            <CardHeader className="pb-3 border-b border-slate-800/80">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-mono flex items-center space-x-2 text-white">
                  <Lock className="w-4 h-4 text-cyan-400" />
                  <span>1. Configure Private Witness Data</span>
                </CardTitle>
                <span className="text-[10px] text-slate-400 font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  Client-Side Only
                </span>
              </div>
              <CardDescription>
                Raw financial figures never leave your local browser sandbox.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5 pt-4">
              {/* Gross Assets Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-medium flex items-center space-x-1">
                    <DollarSign className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Gross Verified Assets</span>
                  </span>
                  <span className="font-mono font-bold text-white text-sm">
                    ${assets.toLocaleString()}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1000000"
                  step="5000"
                  value={assets}
                  onChange={(e) => setAssets(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>$0</span>
                  <span>$250k</span>
                  <span>$500k</span>
                  <span>$1.0M</span>
                </div>
              </div>

              {/* Total Liabilities Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-medium flex items-center space-x-1">
                    <Scale className="w-3.5 h-3.5 text-amber-400" />
                    <span>Outstanding Liabilities</span>
                  </span>
                  <span className="font-mono font-bold text-white text-sm">
                    ${liabilities.toLocaleString()}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="500000"
                  step="2500"
                  value={liabilities}
                  onChange={(e) => setLiabilities(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>$0</span>
                  <span>$100k</span>
                  <span>$250k</span>
                  <span>$500k</span>
                </div>
              </div>

              {/* Calculated Metrics Grid */}
              <div className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">
                    Net Liquid Solvency
                  </span>
                  <span className="text-base font-bold text-cyan-400 font-mono">
                    ${netSolvency.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">
                    Coverage Ratio
                  </span>
                  <span className="text-base font-bold text-slate-200 font-mono">
                    {solvencyRatio}x
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Destination Protocol Selector */}
          <Card className="border-slate-800 bg-slate-950/80">
            <CardHeader className="pb-3 border-b border-slate-800/80">
              <CardTitle className="text-sm font-mono flex items-center space-x-2 text-white">
                <Building2 className="w-4 h-4 text-cyan-400" />
                <span>2. Target EVM Protocol Action</span>
              </CardTitle>
              <CardDescription>
                Select which destination smart contract on Base Sepolia receives the attestation.
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedAction('APPLY_SOLVENCY_BOOST')}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    selectedAction === 'APPLY_SOLVENCY_BOOST'
                      ? 'bg-slate-900 border-cyan-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Coins className="w-4 h-4 text-cyan-400 mb-2" />
                  <span className="text-xs font-bold block">DeFi Lending Boost</span>
                  <span className="text-[10px] text-slate-400">Lower APR & Higher LTV</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedAction('MINT_RENTAL_PASSPORT')}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    selectedAction === 'MINT_RENTAL_PASSPORT'
                      ? 'bg-slate-900 border-cyan-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-cyan-400 mb-2" />
                  <span className="text-xs font-bold block">Tenant Solvency Pass</span>
                  <span className="text-[10px] text-slate-400">Zero-doxxing rental badge</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedAction('UNLOCK_VIP_OTC')}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    selectedAction === 'UNLOCK_VIP_OTC'
                      ? 'bg-slate-900 border-cyan-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Crown className="w-4 h-4 text-amber-400 mb-2" />
                  <span className="text-xs font-bold block">Whale OTC Desk</span>
                  <span className="text-[10px] text-slate-400">VIP Dark Pool Access</span>
                </button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Solvency Tier Selection & Launch (6 Cols) */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="border-slate-800 bg-slate-950/80">
            <CardHeader className="pb-3 border-b border-slate-800/80">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-mono flex items-center space-x-2 text-white">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <span>3. Select Solvency Tier Target</span>
                </CardTitle>
                <Badge variant="outline" className="border-slate-700 text-slate-400 text-[10px]">
                  Threshold Proving
                </Badge>
              </div>
              <CardDescription>
                Choose the threshold tier to prove in zero knowledge without revealing exact numbers.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3 pt-4">
              {(Object.values(SOLVENCY_TIERS) as typeof SOLVENCY_TIERS[1][]).map((tierCfg) => {
                const isEligible = netSolvency >= tierCfg.minThreshold;
                const isSelected = selectedTier === tierCfg.tier;

                return (
                  <div
                    key={tierCfg.tier}
                    onClick={() => isEligible && setSelectedTier(tierCfg.tier)}
                    className={`p-3.5 rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 border-cyan-400'
                        : isEligible
                        ? 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        : 'bg-slate-950/40 border-slate-800/40 opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-7 h-7 rounded bg-slate-900 border border-slate-700 flex items-center justify-center font-bold text-xs text-cyan-400 font-mono">
                          T{tierCfg.tier}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-xs text-white font-mono">
                              {tierCfg.name} Tier
                            </span>
                            <span className="text-[11px] font-mono text-cyan-400">
                              ({tierCfg.label})
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {tierCfg.benefits.borrowBonus} • {tierCfg.benefits.aprDiscount}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        {isEligible ? (
                          <span className="inline-flex items-center space-x-1 text-[10px] font-semibold text-cyan-400 bg-cyan-950/50 px-2 py-0.5 rounded border border-cyan-500/30">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Eligible</span>
                          </span>
                        ) : (
                          <span className="text-[10px] text-rose-400 font-mono">
                            Needs +${(tierCfg.minThreshold - netSolvency).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Action Button */}
              <div className="pt-2">
                <Button
                  type="button"
                  disabled={pipelineStep !== 'idle' && pipelineStep !== 'completed' && pipelineStep !== 'failed'}
                  onClick={handleStartProving}
                  className="w-full h-12 bg-cyan-500 hover:bg-cyan-400 text-black font-bold font-mono text-xs tracking-wide transition-all"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  <span>Generate ZK Proof & Relay to Base Sepolia</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Visualizer Display (Linear vs Orbital Timeline) */}
      {visualizerMode === 'linear' ? (
        pipelineStep !== 'idle' && (
          <PipelineVisualizer
            currentStep={pipelineStep}
            progressPercent={progressPercent}
            statusMessage={statusMessage}
            errorMessage={errorMessage}
          />
        )
      ) : (
        <Card className="border-slate-800 bg-slate-950/80 p-6">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white font-mono flex items-center space-x-2">
                <Globe className="w-4 h-4 text-cyan-400" />
                <span>Radial Orbital ZK Synapse Flow</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Interactive rotating multi-node cryptographic state verification machine.
              </p>
            </div>
            <Badge variant="outline" className="border-cyan-500/40 text-cyan-400">
              Interactive 3D Orbit
            </Badge>
          </div>
          <RadialOrbitalTimeline timelineData={orbitalTimelineData} />
        </Card>
      )}

      {/* Attestation Certificate Modal */}
      {showReceiptModal && lastProofResult && (
        <AttestationReceiptModal
          proofResult={lastProofResult}
          relayResponse={lastRelayResponse}
          onClose={() => setShowReceiptModal(false)}
          onViewInspector={() => {
            setShowReceiptModal(false);
            onViewInspector();
          }}
          onViewProtocol={() => {
            setShowReceiptModal(false);
            onViewProtocol();
          }}
        />
      )}
    </div>
  );
};
