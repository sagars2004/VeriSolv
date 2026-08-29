import React, { useState } from 'react';
import {
  Coins,
  Building2,
  Crown,
  ShieldCheck,
  TrendingUp,
  ArrowUpRight,
  Lock,
  ExternalLink,
  Users,
  BadgeDollarSign,
  Key,
  Zap,
} from './icons.tsx';
import { MidnightProofResult, SOLVENCY_TIERS } from '../types/index.ts';
import { RelayResponse } from '../lib/relay/client.ts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card.tsx';
import { Badge } from './ui/badge.tsx';
import { Button } from './ui/button.tsx';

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
    <div className="space-y-6">
      {/* Header Info Card */}
      <Card className="border-slate-800 bg-slate-950/80 p-6">
        <div className="max-w-3xl">
          <div className="flex items-center space-x-2 mb-3">
            <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 bg-cyan-950/40 text-xs">
              Base Sepolia (Chain ID: 84532)
            </Badge>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            EVM Protocol Consumer Dashboard
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
            Monitor verified solvency attestations consumed cross-chain by target dApps.
            DeFi protocols grant interest rate discounts and higher borrowing caps without collateral movement,
            while landlords and OTC desks verify eligibility with <strong className="text-cyan-400">zero balance leakage</strong>.
          </p>
        </div>
      </Card>

      {/* Protocol Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-800 bg-slate-950/80 p-4">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Total Boosted Liquidity</span>
            <BadgeDollarSign className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-xl font-bold text-white font-mono">
            {latestBoost ? '$3,850,000' : '$3,775,000'}
          </p>
          <span className="text-[10px] text-cyan-400 mt-1 flex items-center font-mono">
            <TrendingUp className="w-3 h-3 mr-1" /> +$75k Midnight Boosted
          </span>
        </Card>

        <Card className="border-slate-800 bg-slate-950/80 p-4">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Avg Borrower APR Discount</span>
            <Coins className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-xl font-bold text-white font-mono">
            {tierConfig ? tierConfig.benefits.aprDiscount.split(' ')[0] : '1.25%'}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block font-mono">
            Subsidized via ZK Solvency
          </span>
        </Card>

        <Card className="border-slate-800 bg-slate-950/80 p-4">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Verified Tenant Passports</span>
            <Building2 className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-xl font-bold text-white font-mono">
            {latestBoost ? '148' : '147'}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block font-mono">
            Zero PDF Statements Leaked
          </span>
        </Card>

        <Card className="border-slate-800 bg-slate-950/80 p-4">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">VIP Whale OTC Members</span>
            <Crown className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-xl font-bold text-white font-mono">
            {userTier === 4 ? '32' : '31'}
          </p>
          <span className="text-[10px] text-amber-400 mt-1 block font-mono">
            Tier 4 ($500k+) Gated Room
          </span>
        </Card>
      </div>

      {/* Protocol Sub-Tabs Navigation */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveSubTab('lending')}
          className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeSubTab === 'lending'
              ? 'bg-cyan-500 text-black shadow-sm'
              : 'text-slate-400 hover:text-slate-200 bg-slate-900/50'
          }`}
        >
          <Coins className="w-3.5 h-3.5" />
          <span>Base Sepolia Lending Pool</span>
        </button>

        <button
          onClick={() => setActiveSubTab('rental')}
          className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeSubTab === 'rental'
              ? 'bg-cyan-500 text-black shadow-sm'
              : 'text-slate-400 hover:text-slate-200 bg-slate-900/50'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Tenant Solvency Pass</span>
        </button>

        <button
          onClick={() => setActiveSubTab('otc')}
          className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeSubTab === 'otc'
              ? 'bg-cyan-500 text-black shadow-sm'
              : 'text-slate-400 hover:text-slate-200 bg-slate-900/50'
          }`}
        >
          <Crown className="w-3.5 h-3.5" />
          <span>Whale Dark Pool OTC</span>
        </button>
      </div>

      {/* Content View 1: Lending Pool Boost */}
      {activeSubTab === 'lending' && (
        <Card className="border-slate-800 bg-slate-950/80 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-base font-bold text-white font-mono flex items-center space-x-2">
                <Coins className="w-4 h-4 text-cyan-400" />
                <span>VeriSolv Lending Pool Boost Market</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Contract: <code className="text-cyan-400 font-mono">0x5FbDB...0aa3</code> on Base Sepolia
              </p>
            </div>

            {tierConfig ? (
              <Badge variant="outline" className="border-cyan-500/40 text-cyan-400 bg-cyan-950/40 text-xs py-1 px-3">
                <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                <span>{tierConfig.name} Tier Boost Active</span>
              </Badge>
            ) : (
              <Badge variant="outline" className="border-slate-700 text-slate-400 text-xs py-1 px-3">
                Standard Unverified Rates
              </Badge>
            )}
          </div>

          {/* Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block mb-1">Borrow Interest Rate (APR)</span>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold text-cyan-400 font-mono">
                  {tierConfig ? `${(5.5 - parseFloat(tierConfig.benefits.aprDiscount)).toFixed(2)}%` : '5.50%'}
                </span>
                {tierConfig && (
                  <span className="text-xs text-slate-500 line-through font-mono">5.50%</span>
                )}
              </div>
              <span className="text-[10px] text-cyan-400 mt-1 block">
                {tierConfig ? `✓ Discount: -${tierConfig.benefits.aprDiscount}` : 'Standard Base Rate'}
              </span>
            </div>

            <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block mb-1">Additional Borrowing Power</span>
              <span className="text-2xl font-bold text-cyan-400 font-mono">
                {tierConfig ? tierConfig.benefits.borrowBonus : '+$0'}
              </span>
              <span className="text-[10px] text-slate-400 mt-1 block">
                {tierConfig ? 'Zero collateral liquidation risk' : 'Standard 75% LTV Cap'}
              </span>
            </div>

            <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block mb-1">Attestation Nullifier Anchor</span>
              <span className="text-xs font-mono text-slate-300 block truncate">
                {latestBoost ? latestBoost.proof.nullifier : '0x0000...0000'}
              </span>
              <span className="text-[10px] text-cyan-400 mt-1 block font-mono">
                {latestBoost ? '✓ Midnight State Confirmed' : 'No Active Proof'}
              </span>
            </div>
          </div>

          {/* Live Loan Execution Sandbox */}
          {tierConfig && (
            <div className="p-4 rounded-lg bg-slate-900/90 border border-slate-800 mb-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white font-mono flex items-center space-x-1.5">
                  <Coins className="w-4 h-4 text-cyan-400" />
                  <span>Execute Boosted Borrow (Base Sepolia Consumer)</span>
                </span>
                <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 text-[10px]">
                  Zero Collateral Boost Active
                </Badge>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Because Midnight verified your solvency in zero knowledge, you can draw against your credit line without depositing locking collateral on Base.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
                <input
                  type="text"
                  readOnly
                  value={`Draw: $${(userTier * 25000).toLocaleString()} USDC Credit Line`}
                  className="w-full sm:flex-1 bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs font-mono text-cyan-300"
                />
                <Button
                  onClick={() => alert(`🎉 Success! Executed draw against VeriSolvLendingBoost.sol on Base Sepolia. Funds disbursed to your EVM wallet at ${(5.5 - parseFloat(tierConfig.benefits.aprDiscount)).toFixed(2)}% APR.`)}
                  className="w-full sm:w-auto bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs h-9 px-4 rounded-lg cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 mr-1" />
                  <span>Execute Boosted Loan</span>
                </Button>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <Button
              onClick={onNavigateToProver}
              className="bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs h-9 px-4 rounded-lg cursor-pointer"
            >
              <span>Upgrade Solvency Attestation</span>
              <ArrowUpRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </Card>
      )}

      {/* Content View 2: Rental Passport */}
      {activeSubTab === 'rental' && (
        <Card className="border-slate-800 bg-slate-950/80 p-6">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Building2 className="w-4 h-4 text-cyan-400" />
                <span>Zero-Knowledge Tenant Passport Gate</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Contract: <code className="text-cyan-400 font-mono">0xe7f17...0512</code> on Base Sepolia
              </p>
            </div>
            <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 font-mono text-[10px]">
              Rental Verification
            </Badge>
          </div>

          <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-800 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-white">Lease Qualification Status</span>
              {userTier >= 2 ? (
                <Badge variant="default" className="bg-cyan-500 text-black text-xs font-mono">
                  Qualified (Tier {userTier} Verified)
                </Badge>
              ) : (
                <Badge variant="destructive" className="text-xs font-mono">
                  Silver Tier ($25k+) Required
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Verify ability to pay rent without handing over bank statements, SSNs, or employer letters.
            </p>
          </div>

          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={onNavigateToProver}
              className="border-slate-700 text-slate-300 hover:text-white text-xs font-medium h-9 px-4 rounded-lg cursor-pointer"
            >
              Generate Silver+ Proof
            </Button>
            <Button
              disabled={userTier < 2 || leaseApproved}
              onClick={() => setLeaseApproved(true)}
              className="bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs h-9 px-4 rounded-lg cursor-pointer"
            >
              {leaseApproved ? '✓ Lease Pass Issued' : 'Apply for Luxury Lease'}
            </Button>
          </div>
        </Card>
      )}

      {/* Content View 3: Whale OTC Room */}
      {activeSubTab === 'otc' && (
        <Card className="border-slate-800 bg-slate-950/80 p-6">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Crown className="w-4 h-4 text-amber-400" />
                <span>Whale Dark Pool OTC Deal Room</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Contract: <code className="text-cyan-400 font-mono">0x9fE46...a6e0</code> on Base Sepolia
              </p>
            </div>
            <Badge variant="outline" className="border-amber-500/40 text-amber-400 font-mono text-[10px]">
              Tier 4 ($500k+) Gated
            </Badge>
          </div>

          <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-800 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-white">VIP Institutional Access</span>
              {userTier === 4 ? (
                <Badge variant="default" className="bg-amber-400 text-black text-xs font-mono font-bold">
                  Whale Access Granted
                </Badge>
              ) : (
                <Badge variant="outline" className="border-slate-700 text-slate-400 text-xs font-mono">
                  Tier 4 Attestation Required
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Institutional off-market block trading room with zero slippage and zero order book frontrunning.
            </p>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={onNavigateToProver}
              className="bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs h-9 px-4 rounded-lg cursor-pointer"
            >
              Prove Tier 4 Solvency
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
