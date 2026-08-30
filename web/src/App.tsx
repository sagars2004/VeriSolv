import React, { useState } from 'react';
import { Navbar } from './components/Navbar.tsx';
import { WalletBar } from './components/WalletBar.tsx';
import { ProverStudio } from './components/ProverStudio.tsx';
import { ProtocolDashboard } from './components/ProtocolDashboard.tsx';
import { PrivacyInspector } from './components/PrivacyInspector.tsx';
import {
  ConnectedEVMWallet,
  DEMO_PROVER_WALLETS,
  connectMetaMask,
  getDemoWallet,
  listenToMetaMaskEvents,
} from './lib/wallet/evm.ts';
import {
  ConnectedMidnightWallet,
  connectMidnightWallet,
} from './lib/wallet/midnight.ts';
import { MidnightProofResult, SolvencyTierLevel, RelayResponse } from './types/index.ts';
import { ExternalLink, BookOpen, ShieldCheck } from './components/icons.tsx';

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

  // Wire real MetaMask events
  React.useEffect(() => {
    const cleanup = listenToMetaMaskEvents(
      async () => {
        try {
          const reconnected = await connectMetaMask();
          setEvmWallet(reconnected);
        } catch {}
      },
      (newChainId) => {
        setEvmWallet((prev) => ({ ...prev, chainId: newChainId }));
      }
    );
    return cleanup;
  }, []);

  const currentPersona = DEMO_PROVER_WALLETS[selectedPersonaIndex] || DEMO_PROVER_WALLETS[0];

  const handleSelectPersona = (index: number) => {
    setSelectedPersonaIndex(index);
    setEvmWallet(getDemoWallet(index));
  };

  const handleConnectMetaMask = async (forcePrompt: boolean = false) => {
    try {
      const connected = await connectMetaMask(forcePrompt);
      setEvmWallet(connected);
    } catch (err: any) {
      if (err.message && !err.message.includes('cancelled')) {
        alert(err.message || 'Failed to connect MetaMask');
      }
    }
  };

  const handleDisconnectMetaMask = () => {
    setEvmWallet(getDemoWallet(selectedPersonaIndex));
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
    <div className="relative min-h-screen bg-[#070b12] text-slate-100 selection:bg-cyan-500/20 selection:text-cyan-300 flex flex-col overflow-x-hidden">
      {/* Sleek Ambient Background Aura */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -left-40 w-[500px] h-[300px] bg-indigo-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-0 w-[450px] h-[300px] bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

      {/* Main UI Content Layer */}
      <div className="relative z-10 flex flex-col min-h-screen">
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
            onDisconnectMetaMask={handleDisconnectMetaMask}
            onConnectMidnight={handleConnectMidnight}
          />

          {/* Tab 1: Prover Studio */}
          {activeTab === 'prover' && (
            <ProverStudio
              key={`${evmWallet.address}-${selectedPersonaIndex}-${currentPersona.name}`}
              evmWallet={evmWallet}
              initialAssets={currentPersona.assetsUsd}
              initialLiabilities={currentPersona.liabilitiesUsd}
              initialTier={currentPersona.recommendedTier as SolvencyTierLevel}
              onProofGenerated={handleProofGenerated}
              onViewInspector={() => setActiveTab('inspector')}
              onViewProtocol={() => setActiveTab('protocol')}
            />
          )}

          {/* Tab 2: Protocol Consumer Dashboard */}
          {activeTab === 'protocol' && (
            <ProtocolDashboard
              proofHistory={proofHistory}
              onNavigateToProver={() => setActiveTab('prover')}
            />
          )}

          {/* Tab 3: Privacy Inspector View */}
          {activeTab === 'inspector' && (
            <PrivacyInspector
              latestProof={latestProofRecord?.proof}
              onNavigateToProver={() => setActiveTab('prover')}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800/80 bg-slate-950/80 backdrop-blur-md py-5 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
            <div className="flex items-center space-x-2.5">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span className="font-bold text-slate-100">VeriSolv Engine</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">Midnight Network Cross-Chain Zero-Knowledge Proofs</span>
            </div>

            <div className="flex items-center space-x-5 text-slate-400">
              <a
                href="https://docs.midnight.network/"
                target="_blank"
                rel="noreferrer"
                className="hover:text-cyan-300 flex items-center space-x-1.5 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Midnight Docs</span>
              </a>

              <a
                href="https://midskills.sevryn.xyz/get-started"
                target="_blank"
                rel="noreferrer"
                className="hover:text-cyan-300 flex items-center space-x-1.5 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>MidSkills</span>
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
