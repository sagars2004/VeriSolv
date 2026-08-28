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
} from 'lucide-react';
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

  // Pipeline State
  const [pipelineStep, setPipelineStep] = useState<ProvingPipelineStep>('idle');
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('Ready to initiate confidential proof generation');
  const [errorMessage, setErrorMessage] = useState<string | undefined>();

  // Receipts
  const [lastProofResult, setLastProofResult] = useState<MidnightProofResult | null>(null);
  const [lastRelayResponse, setLastRelayResponse] = useState<RelayResponse | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState<boolean>(false);

  const netSolvency = Math.max(0, assets - liabilities);
  const solvencyRatio = liabilities > 0 ? (assets / liabilities).toFixed(2) : '∞';

  // Automatically update asset balances when switching personas
  React.useEffect(() => {
    setAssets(initialAssets);
    setLiabilities(initialLiabilities);
    setSelectedTier(initialTier);
  }, [initialAssets, initialLiabilities, initialTier]);

  const handleStartProving = async () => {
    setErrorMessage(undefined);
    setPipelineStep('signing_assertion');
    setProgressPercent(10);
    setStatusMessage('Requesting EIP-712 typed signature from EVM wallet...');

    try {
      // Step 1: EIP-712 Signed Assertion
      const assertion: PrivateBalanceAssertion = await signBalanceAssertion(
        evmWallet.signer,
        assets,
        liabilities
      );

      // Step 2 & 3 & 4: ZK Proving on Midnight
      const proofResult = await generateSolvencyProof(assertion, selectedTier, {
        onProgress: (step, msg, pct) => {
          setPipelineStep(step);
          setStatusMessage(msg);
          setProgressPercent(pct);
        },
      });

      // Step 5: Cross-Chain Relay via VIA Labs
      setPipelineStep('relaying_cross_chain');
      setStatusMessage('Transmitting verified attestation packet via VIA Labs to Base Sepolia...');
      setProgressPercent(90);

      const relayResponse = await dispatchCrossChainRelay(proofResult, selectedAction, 84532);

      setProgressPercent(100);
      setPipelineStep('completed');
      setStatusMessage('Attestation successfully settled on Midnight and executed on Base Sepolia!');

      setLastProofResult(proofResult);
      setLastRelayResponse(relayResponse);
      setShowReceiptModal(true);
      onProofGenerated(proofResult, relayResponse);
    } catch (err: any) {
      console.error('Proving failed:', err);
      setPipelineStep('failed');
      setErrorMessage(err.message || 'An error occurred during proof generation');
      setStatusMessage('Proving pipeline terminated due to validation failure');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Value Proposition Card */}
      <div className="relative rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-surface-subtle via-surface to-surface-subtle border border-surface-border overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

        <div className="max-w-3xl relative z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Midnight Zero-Knowledge Computation Engine</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono">
            Confidential <span className="text-gradient-cyan">Solvency Prover Studio</span>
          </h2>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Prove your financial adequacy across external networks without revealing exact balances, transaction histories, or linking your primary address. 
            Midnight verifies your <code className="text-xs bg-surface-subtle px-1.5 py-0.5 rounded text-cyan-300 font-mono">Assets - Liabilities ≥ Threshold</code> and relays the cryptographic proof.
          </p>
        </div>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Private Balance Configuration (6 Cols) */}
        <div className="lg:col-span-6 space-y-6">
          <div className="glass-panel p-6 border border-surface-border bg-surface/70">
            <h3 className="text-base font-bold text-white font-mono flex items-center space-x-2 mb-1">
              <Lock className="w-4 h-4 text-cyan-400" />
              <span>Private Financial Witness Input</span>
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              These values remain strictly local on your device as private ZK witness variables.
            </p>

            {/* Asset Balance Slider / Input */}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-300 flex items-center space-x-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Gross Cross-Chain Assets</span>
                </span>
                <span className="font-mono text-sm font-bold text-emerald-400">
                  ${assets.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="5000"
                max="1000000"
                step="5000"
                value={assets}
                onChange={(e) => setAssets(Number(e.target.value))}
                className="w-full h-2 bg-surface-subtle rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>$5k</span>
                <span>$250k</span>
                <span>$500k</span>
                <span>$1M+</span>
              </div>
            </div>

            {/* Liabilities Slider / Input */}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-300 flex items-center space-x-1.5">
                  <Scale className="w-3.5 h-3.5 text-amber-400" />
                  <span>Current Liabilities & Debt</span>
                </span>
                <span className="font-mono text-sm font-bold text-amber-400">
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
                className="w-full h-2 bg-surface-subtle rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>$0</span>
                <span>$100k</span>
                <span>$250k</span>
                <span>$500k</span>
              </div>
            </div>

            {/* Calculated Solvency Metrics Card */}
            <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-mono block">
                  Net Liquid Solvency
                </span>
                <span className="text-lg font-extrabold text-cyan-300 font-mono">
                  ${netSolvency.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-mono block">
                  Coverage Ratio
                </span>
                <span className="text-lg font-extrabold text-indigo-300 font-mono">
                  {solvencyRatio}x
                </span>
              </div>
            </div>
          </div>

          {/* Action Destination Protocol Selector */}
          <div className="glass-panel p-6 border border-surface-border bg-surface/70">
            <h3 className="text-base font-bold text-white font-mono flex items-center space-x-2 mb-1">
              <Building2 className="w-4 h-4 text-purple-400" />
              <span>Target EVM Protocol Action</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Select which destination smart contract on Base Sepolia will consume your proof:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setSelectedAction('APPLY_SOLVENCY_BOOST')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedAction === 'APPLY_SOLVENCY_BOOST'
                    ? 'bg-indigo-600/20 border-indigo-500 shadow-md text-white'
                    : 'bg-surface-subtle/50 border-surface-border text-slate-400 hover:text-slate-200'
                }`}
              >
                <Coins className="w-4 h-4 text-indigo-400 mb-2" />
                <span className="text-xs font-bold block">DeFi Lending Boost</span>
                <span className="text-[10px] text-slate-400">Lower APR & Higher LTV</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedAction('MINT_RENTAL_PASSPORT')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedAction === 'MINT_RENTAL_PASSPORT'
                    ? 'bg-purple-600/20 border-purple-500 shadow-md text-white'
                    : 'bg-surface-subtle/50 border-surface-border text-slate-400 hover:text-slate-200'
                }`}
              >
                <Building2 className="w-4 h-4 text-purple-400 mb-2" />
                <span className="text-xs font-bold block">Tenant Solvency Pass</span>
                <span className="text-[10px] text-slate-400">Zero-doxxing rental badge</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedAction('UNLOCK_VIP_OTC')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedAction === 'UNLOCK_VIP_OTC'
                    ? 'bg-amber-600/20 border-amber-500 shadow-md text-white'
                    : 'bg-surface-subtle/50 border-surface-border text-slate-400 hover:text-slate-200'
                }`}
              >
                <Crown className="w-4 h-4 text-amber-400 mb-2" />
                <span className="text-xs font-bold block">Whale OTC Deal Room</span>
                <span className="text-[10px] text-slate-400">VIP Dark Pool Access</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Solvency Tier Selection & Launch (6 Cols) */}
        <div className="lg:col-span-6 space-y-6">
          <div className="glass-panel p-6 border border-surface-border bg-surface/70">
            <h3 className="text-base font-bold text-white font-mono flex items-center space-x-2 mb-1">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Select Attestation Solvency Tier</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Choose the threshold level to prove in zero-knowledge:
            </p>

            <div className="space-y-3">
              {(Object.values(SOLVENCY_TIERS) as typeof SOLVENCY_TIERS[1][]).map((tierCfg) => {
                const isEligible = netSolvency >= tierCfg.minThreshold;
                const isSelected = selectedTier === tierCfg.tier;

                return (
                  <div
                    key={tierCfg.tier}
                    onClick={() => isEligible && setSelectedTier(tierCfg.tier)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? 'bg-surface-subtle border-cyan-400 shadow-glow-cyan scale-[1.01]'
                        : isEligible
                        ? 'bg-surface/50 border-surface-border hover:border-slate-500'
                        : 'bg-surface/30 border-surface-border/40 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-8 h-8 rounded-lg bg-gradient-to-tr ${tierCfg.badgeColor} flex items-center justify-center font-bold text-xs text-white shadow-sm font-mono`}
                        >
                          T{tierCfg.tier}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-sm text-white font-mono">
                              {tierCfg.name} Tier
                            </span>
                            <span className="text-[11px] font-mono text-cyan-300">
                              ({tierCfg.label})
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {tierCfg.benefits.borrowBonus} • {tierCfg.benefits.aprDiscount}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        {isEligible ? (
                          <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Eligible</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-rose-400 font-mono">
                            Needs +${(tierCfg.minThreshold - netSolvency).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action CTA Button */}
            <div className="mt-6">
              <button
                type="button"
                disabled={pipelineStep !== 'idle' && pipelineStep !== 'completed' && pipelineStep !== 'failed'}
                onClick={handleStartProving}
                className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 hover:from-cyan-400 hover:via-indigo-500 hover:to-purple-500 text-white font-bold text-sm font-mono tracking-wide shadow-glow-cyan transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                <Zap className="w-4 h-4 text-cyan-200 group-hover:scale-110 transition-transform" />
                <span>Generate ZK Proof & Relay to Base</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Pipeline Visualizer (Appears during/after proving) */}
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
