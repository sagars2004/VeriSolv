import React, { useState } from 'react';
import {
  Coins,
  Building2,
  Crown,
  ShieldCheck,
  TrendingUp,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
  Lock,
  ExternalLink,
  Users,
  BadgeDollarSign,
  Key,
} from 'lucide-react';
import { MidnightProofResult, SOLVENCY_TIERS } from '../types/index.ts';
import { RelayResponse } from '../lib/relay/client.ts';

interface ProtocolDashboardProps {
  proofHistory: { proof: MidnightProofResult; relay: RelayResponse }[];
  onNavigateToProver: () => void;
}

export const ProtocolDashboard: React.FC<ProtocolDashboardProps> = ({
  proofHistory,
  onNavigateToProver,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'lending' | 'rental' | 'otc'>('lending');

  // Simulated base lending state
  const latestBoost = proofHistory[0] || null;
  const userTier = latestBoost?.proof.tier || 0;
  const tierConfig = userTier > 0 ? SOLVENCY_TIERS[userTier as 1 | 2 | 3 | 4] : null;

  // Mock approved tenants and OTC members
  const [leaseApproved, setLeaseApproved] = useState(false);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Banner */}
      <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-surface-subtle via-surface to-surface-subtle border border-indigo-500/20 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

        <div className="max-w-3xl relative z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-3">
            <Coins className="w-3.5 h-3.5" />
            <span>Destination Consumer Protocols (Base Sepolia)</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono">
            EVM Protocol <span className="text-gradient-purple">Consumer Dashboard</span>
          </h2>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Monitor verified solvency attestations consumed cross-chain by target dApps.
            DeFi protocols grant interest rate discounts and higher borrowing caps without collateral movement,
            while landlords and OTC desks verify eligibility with <strong className="text-cyan-300">zero balance leakage</strong>.
          </p>
        </div>
      </div>

      {/* Protocol Metrics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 border border-surface-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Total Boosted Liquidity</span>
            <BadgeDollarSign className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-2xl font-extrabold text-white font-mono">
            {latestBoost ? '$3,850,000' : '$3,775,000'}
          </p>
          <span className="text-[10px] text-emerald-400 mt-1 flex items-center font-mono">
            <TrendingUp className="w-3 h-3 mr-1" /> +$75k Midnight Boosted
          </span>
        </div>

        <div className="glass-panel p-5 border border-surface-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Avg Borrower APR Discount</span>
            <Coins className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-extrabold text-white font-mono">
            {tierConfig ? tierConfig.benefits.aprDiscount.split(' ')[0] : '1.25%'}
          </p>
          <span className="text-[10px] text-indigo-300 mt-1 block font-mono">
            Subsidized via ZK Solvency
          </span>
        </div>

        <div className="glass-panel p-5 border border-surface-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Verified Tenant Passports</span>
            <Building2 className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-extrabold text-white font-mono">
            {latestBoost ? '148' : '147'}
          </p>
          <span className="text-[10px] text-purple-300 mt-1 block font-mono">
            Zero PDF Statements Leaked
          </span>
        </div>

        <div className="glass-panel p-5 border border-surface-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">VIP Whale OTC Members</span>
            <Crown className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-white font-mono">
            {userTier === 4 ? '32' : '31'}
          </p>
          <span className="text-[10px] text-amber-300 mt-1 block font-mono">
            Tier 4 ($500k+) Gated Room
          </span>
        </div>
      </div>

      {/* Protocol Sub-Tabs Navigation */}
      <div className="flex items-center space-x-2 border-b border-surface-border pb-4">
        <button
          onClick={() => setActiveSubTab('lending')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'lending'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 bg-surface-subtle/50'
          }`}
        >
          <Coins className="w-3.5 h-3.5" />
          <span>Base Sepolia Lending Pool</span>
        </button>

        <button
          onClick={() => setActiveSubTab('rental')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'rental'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 bg-surface-subtle/50'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Tenant Solvency Passport Desk</span>
        </button>

        <button
          onClick={() => setActiveSubTab('otc')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'otc'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 bg-surface-subtle/50'
          }`}
        >
          <Crown className="w-3.5 h-3.5" />
          <span>Whale Dark Pool OTC Room</span>
        </button>
      </div>

      {/* Content View 1: Lending Pool Boost */}
      {activeSubTab === 'lending' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 border border-indigo-500/30 bg-surface/70">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-lg font-bold text-white font-mono flex items-center space-x-2">
                  <Coins className="w-5 h-5 text-indigo-400" />
                  <span>VeriSolv Lending Pool Boost Market</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Contract: <code className="text-indigo-300 font-mono">0x5FbDB...0aa3</code> on Base Sepolia
                </p>
              </div>

              {tierConfig ? (
                <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{tierConfig.name} Tier Boost Active</span>
                </div>
              ) : (
                <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-800 text-slate-400 text-xs font-semibold">
                  <span>Standard Unverified Rates</span>
                </div>
              )}
            </div>

            {/* Comparison Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {/* Borrow APR */}
              <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border">
                <span className="text-xs text-slate-400 block mb-1">Borrow Interest Rate (APR)</span>
                <div className="flex items-baseline space-x-2">
                  <span className="text-2xl font-extrabold text-emerald-400 font-mono">
                    {tierConfig ? `${(5.5 - parseFloat(tierConfig.benefits.aprDiscount)).toFixed(2)}%` : '5.50%'}
                  </span>
                  {tierConfig && (
                    <span className="text-xs text-slate-500 line-through font-mono">5.50%</span>
                  )}
                </div>
                <span className="text-[10px] text-emerald-400 mt-1 block">
                  {tierConfig ? `✓ Discount: -${tierConfig.benefits.aprDiscount}` : 'Standard Base Rate'}
                </span>
              </div>

              {/* Borrow Limit Bonus */}
              <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border">
                <span className="text-xs text-slate-400 block mb-1">Total Borrow Limit</span>
                <div className="flex items-baseline space-x-2">
                  <span className="text-2xl font-extrabold text-cyan-300 font-mono">
                    {tierConfig ? `$${(50000 + parseInt(tierConfig.benefits.borrowBonus.replace(/[^0-9]/g, ''))).toLocaleString()}` : '$50,000'}
                  </span>
                </div>
                <span className="text-[10px] text-cyan-400 mt-1 block">
                  {tierConfig ? `✓ Midnight Bonus: ${tierConfig.benefits.borrowBonus}` : 'Standard Collateral Cap'}
                </span>
              </div>

              {/* Max Loan-To-Value */}
              <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border">
                <span className="text-xs text-slate-400 block mb-1">Effective Max LTV</span>
                <div className="flex items-baseline space-x-2">
                  <span className="text-2xl font-extrabold text-indigo-300 font-mono">
                    {tierConfig ? '88.5%' : '75.0%'}
                  </span>
                  {tierConfig && (
                    <span className="text-xs text-slate-500 line-through font-mono">75.0%</span>
                  )}
                </div>
                <span className="text-[10px] text-indigo-400 mt-1 block">
                  {tierConfig ? '+13.5% Under-collateralized leeway' : 'Standard Collateral Requirement'}
                </span>
              </div>
            </div>

            {/* CTA action */}
            {!tierConfig && (
              <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-xs text-slate-300">
                  Prove solvency on Midnight to lower your APR to as low as <strong className="text-emerald-400">2.00%</strong> and unlock up to <strong className="text-cyan-300">+$350k</strong> in borrowing power without bridging your funds.
                </div>
                <button
                  onClick={onNavigateToProver}
                  className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shrink-0 flex items-center space-x-1"
                >
                  <span>Prove on Midnight</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Content View 2: Rental Solvency Pass Desk */}
      {activeSubTab === 'rental' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 border border-purple-500/30 bg-surface/70">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white font-mono flex items-center space-x-2">
                  <Building2 className="w-5 h-5 text-purple-400" />
                  <span>Confidential Tenant Solvency Verification</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Landlord view: Verify tenant reserve requirements with cryptographic proofs and zero pay-stub fraud.
                </p>
              </div>
            </div>

            {/* Applicant Verification Table */}
            <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-border">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5 text-purple-300" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white font-mono">
                      Applicant: {latestBoost ? latestBoost.proof.rawPrivateData.signer.slice(0, 8) + '...' + latestBoost.proof.rawPrivateData.signer.slice(-6) : '0x71C8...689E'}
                    </span>
                    <p className="text-[11px] text-slate-400 font-mono">
                      Attestation: {latestBoost ? latestBoost.proof.nullifier.slice(0, 18) + '...' : '0xbb7c03bf...'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="inline-flex items-center space-x-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Reserve Verified (Tier {userTier || 3})</span>
                  </span>

                  <button
                    onClick={() => setLeaseApproved(!leaseApproved)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      leaseApproved
                        ? 'bg-emerald-600 text-white'
                        : 'bg-purple-600 hover:bg-purple-500 text-white'
                    }`}
                  >
                    {leaseApproved ? '✓ Lease Issued' : 'Approve Lease Agreement'}
                  </button>
                </div>
              </div>

              {/* Privacy Guarantee callout */}
              <div className="pt-4 flex items-center space-x-2 text-xs text-slate-400">
                <Lock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>
                  <strong>Zero-Knowledge Assurance:</strong> Landlord verified liquid reserves exceed 12 months rent without viewing bank balances, account numbers, or employer details.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content View 3: Whale Dark Pool OTC Room */}
      {activeSubTab === 'otc' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 border border-amber-500/30 bg-surface/70">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white font-mono flex items-center space-x-2">
                  <Crown className="w-5 h-5 text-amber-400" />
                  <span>Whale Dark Pool & OTC Deal Room</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Private threshold-gated institutional liquidity. Requires verified Tier 4 ($500k+ Solvency) on Midnight.
                </p>
              </div>

              {userTier === 4 ? (
                <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                  <Crown className="w-3.5 h-3.5" />
                  <span>Whale VIP Access Granted</span>
                </div>
              ) : (
                <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Tier 4 Solvency Required</span>
                </div>
              )}
            </div>

            {userTier === 4 ? (
              <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-bold text-white font-mono">Live Institutional Dark Pool Book</span>
                  <span className="text-[10px] text-emerald-400 font-mono">100% MEV & Front-Running Protected</span>
                </div>
                <div className="space-y-2 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-surface/80 border border-surface-border flex justify-between">
                    <span className="text-slate-300">BUY 500 ETH @ $2,840 (USDC)</span>
                    <span className="text-amber-400">Anonymous Trader #048</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-surface/80 border border-surface-border flex justify-between">
                    <span className="text-slate-300">SELL 1,200,000 NIGHT @ $0.85 (USDT)</span>
                    <span className="text-amber-400">Anonymous Trader #112</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-surface-subtle/80 border border-surface-border text-center">
                <Lock className="w-8 h-8 text-amber-400 mx-auto mb-2 opacity-80" />
                <h4 className="text-sm font-bold text-white font-mono">Whale OTC Room is Gated</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  Switch to the Charles (Whale) persona or input $500,000+ net solvency in Prover Studio to unlock VIP Dark Pool trading.
                </p>
                <button
                  onClick={onNavigateToProver}
                  className="mt-4 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold"
                >
                  Go to Prover Studio (Prove Tier 4)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Cross-Chain Attestation Relayed Feed */}
      <div className="glass-panel p-6 border border-surface-border">
        <h3 className="text-sm font-bold text-white font-mono mb-4 flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span>Live Cross-Chain Attestation Relayer Feed</span>
        </h3>

        {proofHistory.length > 0 ? (
          <div className="space-y-2.5 font-mono text-xs">
            {proofHistory.map((item, idx) => (
              <div
                key={item.proof.nullifier}
                className="p-3 rounded-xl bg-surface-subtle border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-center space-x-2.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span className="font-bold text-cyan-300">
                    Tier {item.proof.tier} Solvency ({item.proof.tier === 1 ? '$10k+' : item.proof.tier === 2 ? '$25k+' : item.proof.tier === 3 ? '$100k+' : '$500k+'})
                  </span>
                  <span className="text-slate-500">|</span>
                  <span className="text-slate-400 truncate max-w-[140px]">
                    {item.proof.nullifier.slice(0, 10)}...
                  </span>
                </div>

                <div className="flex items-center space-x-3 text-[11px] text-slate-400">
                  <span className="text-purple-300">Midnight #{item.proof.blockHeight}</span>
                  <span>→</span>
                  <span className="text-cyan-300">{item.relay.result.destinationChain}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 font-mono">
            No attestations relayed yet. Generate a proof in Prover Studio to see live relay telemetry.
          </p>
        )}
      </div>
    </div>
  );
};
