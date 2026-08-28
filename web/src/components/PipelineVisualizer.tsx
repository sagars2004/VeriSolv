import React from 'react';
import {
  FileKey2,
  Binary,
  Cpu,
  Database,
  ArrowRightLeft,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { ProvingPipelineStep } from '../types/index.ts';

interface PipelineVisualizerProps {
  currentStep: ProvingPipelineStep;
  progressPercent: number;
  statusMessage: string;
  errorMessage?: string;
}

const PIPELINE_STAGES: {
  id: ProvingPipelineStep;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'signing_assertion',
    title: '1. EIP-712 Signature',
    subtitle: 'Sign private balance assertion',
    icon: FileKey2,
  },
  {
    id: 'preparing_witness',
    title: '2. Witness Assembly',
    subtitle: 'Prepare private circuit inputs',
    icon: Binary,
  },
  {
    id: 'generating_zk_proof',
    title: '3. Local Proof Server',
    subtitle: 'Generate ZK-SNARK circuit proof',
    icon: Cpu,
  },
  {
    id: 'settling_midnight_ledger',
    title: '4. Midnight Settlement',
    subtitle: 'Record nullifier to ledger',
    icon: Database,
  },
  {
    id: 'relaying_cross_chain',
    title: '5. Cross-Chain Relay',
    subtitle: 'VIA Labs dispatch to Base',
    icon: ArrowRightLeft,
  },
];

export const PipelineVisualizer: React.FC<PipelineVisualizerProps> = ({
  currentStep,
  progressPercent,
  statusMessage,
  errorMessage,
}) => {
  const getStepStatus = (stepId: ProvingPipelineStep) => {
    const stepOrder: ProvingPipelineStep[] = [
      'signing_assertion',
      'preparing_witness',
      'generating_zk_proof',
      'settling_midnight_ledger',
      'relaying_cross_chain',
      'completed',
    ];

    const currentIndex = stepOrder.indexOf(currentStep);
    const stepIndex = stepOrder.indexOf(stepId);

    if (currentStep === 'failed') return 'error';
    if (currentStep === 'completed' || stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="glass-panel p-6 border border-cyan-500/20 shadow-glow-cyan bg-surface/60 my-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-white font-mono flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
            <span>Zero-Knowledge Proof Progression Pipeline</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time client-side cryptographic proving & cross-chain settlement pipeline
          </p>
        </div>

        <div className="text-right">
          <span className="font-mono text-sm font-bold text-cyan-300">
            {progressPercent}%
          </span>
          <span className="text-[10px] text-slate-500 block font-mono">COMPLETION</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-surface-border rounded-full overflow-hidden mb-6 p-0.5">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500 rounded-full transition-all duration-500 shadow-glow-cyan"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* 5-Stage Stepper Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {PIPELINE_STAGES.map((stage) => {
          const status = getStepStatus(stage.id);
          const Icon = stage.icon;

          return (
            <div
              key={stage.id}
              className={`p-3.5 rounded-xl border transition-all duration-300 relative overflow-hidden ${
                status === 'active'
                  ? 'bg-gradient-to-b from-cyan-500/15 to-indigo-500/10 border-cyan-400/60 shadow-glow-cyan scale-[1.02]'
                  : status === 'completed'
                  ? 'bg-surface-subtle/80 border-emerald-500/40 text-emerald-300'
                  : status === 'error'
                  ? 'bg-rose-500/10 border-rose-500/40 text-rose-300'
                  : 'bg-surface/40 border-surface-border/60 text-slate-500 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    status === 'active'
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : status === 'completed'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-surface-border/40 text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                <div>
                  {status === 'active' && (
                    <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                  )}
                  {status === 'completed' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                  {status === 'error' && (
                    <AlertCircle className="w-4 h-4 text-rose-400" />
                  )}
                </div>
              </div>

              <h4 className="text-xs font-semibold text-white tracking-tight truncate">
                {stage.title}
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2 leading-snug">
                {stage.subtitle}
              </p>

              {status === 'active' && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-cyan-400 animate-pulse" />
              )}
            </div>
          );
        })}
      </div>

      {/* Live Status Message Card */}
      <div className="mt-4 p-3 rounded-xl bg-surface-subtle/90 border border-surface-border flex items-center space-x-3">
        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></div>
        <p className="text-xs font-mono text-slate-300 flex-1 truncate">
          <span className="text-slate-500">STATUS:</span> {statusMessage}
        </p>
      </div>

      {errorMessage && (
        <div className="mt-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center space-x-3 text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
};
