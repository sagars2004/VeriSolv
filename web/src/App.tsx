import React, { useState } from 'react';
import { Navbar } from './components/Navbar.tsx';
import { WalletBar } from './components/WalletBar.tsx';
import { ProverStudio } from './components/ProverStudio.tsx';
import {
  ConnectedEVMWallet,
  DEMO_PROVER_WALLETS,
  connectMetaMask,
  getDemoWallet,
} from './lib/wallet/evm.ts';
import {
  ConnectedMidnightWallet,
  connectMidnightWallet,
} from './lib/wallet/midnight.ts';
import { MidnightProofResult, SolvencyTierLevel } from './types/index.ts';
import { RelayResponse } from './lib/relay/client.ts';
import { ExternalLink, ShieldCheck, ArrowRightLeft, Eye, Github, BookOpen } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'prover' | 'protocol' | 'inspector'>('prover');

  // Wallet State
  const [selectedPersonaIndex, setSelectedPersonaIndex] = useState<number>(0);
  const [evmWallet, setEvmWallet] = useState<ConnectedEVMWallet>(getDemoWallet(0));
  const [midnightWallet, setMidnightWallet] = useState<ConnectedMidnightWallet>({
    walletType: 'Midnight Dev',
    address: 'mn_preprod1q9x082kf8h2v8w6n9f4m80q2e1a3z5c7',
    shieldedNightBalance: '5,000.00 NIGHT',
    unshieldedNightBalance: '120.50 NIGHT',
    network: 'Midnight Preprod',
    isConnected: true,
  });

  // Proof & Attestation History State
  const [proofHistory, setProofHistory] = useState<{
    proof: MidnightProofResult;
    relay: RelayResponse;
  }[]>([]);

  const currentPersona = DEMO_PROVER_WALLETS[selectedPersonaIndex] || DEMO_PROVER_WALLETS[0];

  const handleSelectPersona = (index: number) => {
    setSelectedPersonaIndex(index);
    setEvmWallet(getDemoWallet(index));
  };

  const handleConnectMetaMask = async () => {
    const connected = await connectMetaMask();
    setEvmWallet(connected);
  };

  const handleConnectMidnight = async () => {
    const connected = await connectMidnightWallet();
    setMidnightWallet(connected);
  };

  const handleProofGenerated = (proof: MidnightProofResult, relay: RelayResponse) => {
    setProofHistory((prev) => [
      { proof, relay },
      ...prev.filter((p) => p.proof.nullifier !== proof.nullifier),
    ]);
  };

  const latestProofRecord = proofHistory[0] || null;

  return (
    <div className="min-h-screen bg-[#070b12] text-slate-100 bg-grid-cyber relative flex flex-col selection:bg-cyan-500/20 selection:text-cyan-300">
      {/* Background Lighting Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-gradient-to-b from-indigo-600/10 via-cyan-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        midnightConnected={midnightWallet.isConnected}
        evmConnected={true}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Wallet & Persona Selection Bar */}
        <WalletBar
          evmWallet={evmWallet}
          midnightWallet={midnightWallet}
          selectedPersonaIndex={selectedPersonaIndex}
          onSelectPersona={handleSelectPersona}
          onConnectMetaMask={handleConnectMetaMask}
          onConnectMidnight={handleConnectMidnight}
        />

        {/* Tab 1: Prover Studio */}
        {activeTab === 'prover' && (
          <ProverStudio
            evmWallet={evmWallet}
            initialAssets={currentPersona.assetsUsd}
            initialLiabilities={currentPersona.liabilitiesUsd}
            initialTier={currentPersona.recommendedTier as SolvencyTierLevel}
            onProofGenerated={handleProofGenerated}
            onViewInspector={() => setActiveTab('inspector')}
            onViewProtocol={() => setActiveTab('protocol')}
          />
        )}

        {/* Tab 2: Protocol Consumer View (Stub for Step 7) */}
        {activeTab === 'protocol' && (
          <div className="glass-panel p-8 text-center border border-indigo-500/30">
            <ArrowRightLeft className="w-12 h-12 text-indigo-400 mx-auto mb-3" />
            <h3 className="text-xl font-bold text-white font-mono">Protocol Consumer Dashboard</h3>
            <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
              {latestProofRecord
                ? `Active Attestation Relayed! Tier ${latestProofRecord.proof.tier} boost verified on Base Sepolia.`
                : 'Generate a proof in the Prover Studio to unlock and monitor live lending boosts & rental passes.'}
            </p>
            <button
              onClick={() => setActiveTab('prover')}
              className="mt-6 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
            >
              Go to Prover Studio
            </button>
          </div>
        )}

        {/* Tab 3: Privacy Inspector View (Stub for Step 7) */}
        {activeTab === 'inspector' && (
          <div className="glass-panel p-8 text-center border border-pink-500/30">
            <Eye className="w-12 h-12 text-pink-400 mx-auto mb-3" />
            <h3 className="text-xl font-bold text-white font-mono">"What The Chain Saw" Privacy Inspector</h3>
            <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
              Interactive side-by-side comparison between your private financial data and public ledger disclosure.
            </p>
            <button
              onClick={() => setActiveTab('prover')}
              className="mt-6 px-5 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-semibold"
            >
              Generate Attestation First
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-surface-border/60 bg-[#070b12]/90 backdrop-blur-md py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <div className="flex items-center space-x-3">
            <span className="font-bold text-white font-mono">VeriSolv Engine</span>
            <span>•</span>
            <span className="text-indigo-400">Midnight 48-Hour Hackathon (Cross-Chain Track)</span>
          </div>

          <div className="flex items-center space-x-6 text-slate-400">
            <a
              href="https://docs.midnight.network/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-cyan-300 flex items-center space-x-1 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Midnight Docs</span>
            </a>

            <a
              href="https://midskills.sevryn.xyz/get-started"
              target="_blank"
              rel="noreferrer"
              className="hover:text-cyan-300 flex items-center space-x-1 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>MidSkills</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
