import React from 'react';
import {
  FileText,
  ShieldCheck,
  Code,
  Lock,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from './icons.tsx';
import { ProvingPipelineStep } from '../types/index.ts';
import { Card } from './ui/card.tsx';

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
    subtitle: 'Sign typed private balance assertion',
    icon: FileText,
  },
  {
    id: 'preparing_witness',
    title: '2. Witness Validation',
    subtitle: 'Evaluate threshold constraints locally',
    icon: ShieldCheck,
  },
  {
    id: 'generating_zk_proof',
    title: '3. Midnight ZK Circuit',
    subtitle: 'Generate ZK-SNARK circuit proof',
    icon: Code,
  },
  {
    id: 'settling_midnight_ledger',
    title: '4. Ledger Settlement',
    subtitle: 'Record nullifier to Midnight ledger',
    icon: Lock,
  },
  {
    id: 'relaying_cross_chain',
    title: '5. Cross-Chain Relay',
    subtitle: 'VIA Labs dispatch to Base Sepolia',
    icon: Zap,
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
    <Card className="border-slate-800 bg-slate-950/80 p-6 my-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-white font-mono flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>Zero-Knowledge Proof Progression Pipeline</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time client-side cryptographic proving & cross-chain settlement
          </p>
        </div>

        <div className="text-right">
          <span className="font-mono text-sm font-bold text-cyan-400">
            {progressPercent}%
          </span>
          <span className="text-[10px] text-slate-500 block font-mono">PROGRESS</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-5">
        <div
          className="h-full bg-cyan-400 rounded-full transition-all duration-300"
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
              className={`p-3 rounded-lg border transition-all ${
                status === 'active'
                  ? 'bg-slate-900 border-cyan-400 text-white'
                  : status === 'completed'
                  ? 'bg-slate-900/60 border-slate-700 text-slate-300'
                  : status === 'error'
                  ? 'bg-rose-950/30 border-rose-500 text-rose-300'
                  : 'bg-slate-950/40 border-slate-800/60 text-slate-500 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className={`w-7 h-7 rounded flex items-center justify-center ${
                    status === 'active'
                      ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/40'
                      : status === 'completed'
                      ? 'bg-slate-800 text-cyan-400'
                      : 'bg-slate-900 text-slate-500'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>

                <div>
                  {status === 'active' && (
                    <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                  )}
                  {status === 'completed' && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                  )}
                  {status === 'error' && (
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                  )}
                </div>
              </div>

              <h4 className="text-xs font-semibold text-white tracking-tight truncate">
                {stage.title}
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2 leading-snug">
                {stage.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* Live Status Message Card */}
      <div className="mt-4 p-3 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center space-x-3">
        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></div>
        <p className="text-xs font-mono text-slate-300 flex-1 truncate">
          <span className="text-slate-500">STATUS:</span> {statusMessage}
        </p>
      </div>

      {errorMessage && (
        <div className="mt-3 p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 flex items-center space-x-3 text-rose-300 text-xs">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </Card>
  );
};
