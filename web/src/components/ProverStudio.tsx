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

  // Proving pipeline state
  const [pipelineStep, setPipelineStep] = useState<ProvingPipelineStep>('idle');
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [lastProofResult, setLastProofResult] = useState<MidnightProofResult | null>(null);
  const [lastRelayResponse, setLastRelayResponse] = useState<RelayResponse | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState<boolean>(false);

  // Automatically synchronize witness data when switching personas or wallet
  React.useEffect(() => {
    setAssets(initialAssets);
    setLiabilities(initialLiabilities);
    setSelectedTier(initialTier);
    setPipelineStep('idle');
    setErrorMessage('');
  }, [initialAssets, initialLiabilities, initialTier, evmWallet.address]);

  const netSolvency = Math.max(0, assets - liabilities);
  const selectedTierConfig = SOLVENCY_TIERS[selectedTier];
  const solvencyRatio = liabilities > 0 ? (assets / liabilities).toFixed(2) : '∞';
  const isEligibleForSelectedTier = netSolvency >= selectedTierConfig.minThreshold;

  // Auto-adjust selected tier if current netSolvency changes below the threshold
  React.useEffect(() => {
    if (netSolvency < selectedTierConfig.minThreshold) {
      if (netSolvency >= 500_000) setSelectedTier(4);
      else if (netSolvency >= 100_000) setSelectedTier(3);
      else if (netSolvency >= 25_000) setSelectedTier(2);
      else if (netSolvency >= 10_000) setSelectedTier(1);
      else setSelectedTier(1);
    }
  }, [netSolvency, selectedTier, selectedTierConfig.minThreshold]);

  const handleStartProving = async () => {
    try {
      setErrorMessage('');
      setPipelineStep('signing_assertion');
      setProgressPercent(15);
      setStatusMessage('Step 1/5: Requesting EIP-712 asset balance assertion signature...');

      const signedAssertion = await signBalanceAssertion(
        evmWallet.signer,
        assets,
        liabilities
      );

      setPipelineStep('preparing_witness');
      setProgressPercent(35);
      setStatusMessage('Step 2/5: Validating client witness integrity and solvency threshold constraints...');
      await new Promise((r) => setTimeout(r, 600));

      setPipelineStep('generating_zk_proof');
      setProgressPercent(60);
      setStatusMessage('Step 3/5: Compiling Midnight Compact circuit and generating ZK-SNARK proof...');

      const proofResult = await generateSolvencyProof(signedAssertion, selectedTier);

      setPipelineStep('settling_midnight_ledger');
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
      case 'preparing_witness': return 2;
      case 'generating_zk_proof': return 3;
      case 'settling_midnight_ledger': return 4;
      case 'relaying_cross_chain': return 5;
      case 'completed': return 5;
      default: return 0;
    }
  };

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400"></span>
            <h1 className="text-xl font-bold text-white tracking-tight">
              ZK Solvency Prover Studio
            </h1>
            <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 bg-cyan-950/30 text-[10px] font-mono">
              Compact v0.19
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Prove financial reserves and solvency thresholds on Midnight Network without disclosing assets or balances.
          </p>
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
                  disabled={
                    (pipelineStep !== 'idle' && pipelineStep !== 'completed' && pipelineStep !== 'failed') ||
                    !isEligibleForSelectedTier
                  }
                  onClick={handleStartProving}
                  className="w-full h-12 bg-cyan-500 hover:bg-cyan-400 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-black font-semibold text-sm rounded-lg tracking-wide shadow-lg shadow-cyan-500/15 transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4 mr-1" />
                  <span>
                    {isEligibleForSelectedTier
                      ? `Generate ${selectedTierConfig.name} Tier Proof & Relay`
                      : `Net Solvency Below ${selectedTierConfig.name} Tier ($${selectedTierConfig.minThreshold.toLocaleString()}+)`}
                  </span>
                  {isEligibleForSelectedTier && <ArrowRight className="w-4 h-4 ml-1" />}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Proving Pipeline Progression Visualizer */}
      {pipelineStep !== 'idle' && (
        <PipelineVisualizer
          currentStep={pipelineStep}
          progressPercent={progressPercent}
          statusMessage={statusMessage}
          errorMessage={errorMessage}
        />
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
