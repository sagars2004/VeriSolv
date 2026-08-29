export type SolvencyTierLevel = 1 | 2 | 3 | 4;

export interface SolvencyTierConfig {
  tier: SolvencyTierLevel;
  name: 'Bronze' | 'Silver' | 'Gold' | 'Whale';
  minThreshold: number;
  label: string;
  badgeColor: string;
  benefits: {
    borrowBonus: string;
    aprDiscount: string;
    rentalStatus: string;
    otcAccess: boolean;
  };
}

export const SOLVENCY_TIERS: Record<SolvencyTierLevel, SolvencyTierConfig> = {
  1: {
    tier: 1,
    name: 'Bronze',
    minThreshold: 10_000,
    label: '$10,000+ Reserve',
    badgeColor: 'from-amber-700 to-amber-500',
    benefits: {
      borrowBonus: '+$5,000 Limit',
      aprDiscount: '0.25% APR Discount',
      rentalStatus: 'Eligible for Standard Studio',
      otcAccess: false,
    },
  },
  2: {
    tier: 2,
    name: 'Silver',
    minThreshold: 25_000,
    label: '$25,000+ Reserve',
    badgeColor: 'from-slate-400 to-slate-200',
    benefits: {
      borrowBonus: '+$15,000 Limit',
      aprDiscount: '0.75% APR Discount',
      rentalStatus: 'Eligible for 2-Bed Luxury Rental',
      otcAccess: false,
    },
  },
  3: {
    tier: 3,
    name: 'Gold',
    minThreshold: 100_000,
    label: '$100,000+ Reserve',
    badgeColor: 'from-amber-400 to-yellow-500',
    benefits: {
      borrowBonus: '+$75,000 Limit',
      aprDiscount: '1.75% APR Discount',
      rentalStatus: 'Executive Penthouse Passport',
      otcAccess: false,
    },
  },
  4: {
    tier: 4,
    name: 'Whale',
    minThreshold: 500_000,
    label: '$500,000+ Reserve',
    badgeColor: 'from-cyan-400 to-indigo-500',
    benefits: {
      borrowBonus: '+$350,000 Limit',
      aprDiscount: '3.50% APR Discount',
      rentalStatus: 'VIP Ultra-High-Net-Worth Badge',
      otcAccess: true,
    },
  },
};

export type ProvingPipelineStep =
  | 'idle'
  | 'signing_assertion'
  | 'preparing_witness'
  | 'generating_zk_proof'
  | 'settling_midnight_ledger'
  | 'relaying_cross_chain'
  | 'completed'
  | 'failed';

export interface ProvingStepInfo {
  id: ProvingPipelineStep;
  label: string;
  description: string;
  durationMs: number;
}

export interface PrivateBalanceAssertion {
  balanceUsd: number;
  liabilitiesUsd: number;
  salt: string;
  signerAddress: string;
  timestamp: number;
  signature: string;
}

export interface MidnightProofResult {
  nullifier: string;
  tier: SolvencyTierLevel;
  minThreshold: number;
  txHash: string;
  blockHeight: number;
  timestamp: number;
  zkProofBytes: string;
  isRecordedOnLedger: boolean;
  rawPrivateData: {
    balance: number;
    liabilities: number;
    salt: string;
    signer: string;
  };
}

export interface CrossChainRelayReceipt {
  status: 'pending' | 'success' | 'failed';
  evmTxHash?: string;
  destinationChain: 'Base Sepolia' | 'Ethereum Sepolia';
  targetContract: string;
  borrowLimitBonus: string;
  aprDiscountBps: number;
  timestamp: number;
  gasUsed: string;
}

export type ConsumerAction = 'APPLY_SOLVENCY_BOOST' | 'MINT_RENTAL_PASSPORT' | 'UNLOCK_VIP_OTC';

export interface ViaLabsCrossChainPacket {
  version: '1.0.0';
  protocol: 'VIA_LABS_MESSAGE_BUS' | 'EFFECTSTREAM_ZK_SYNC';
  sourceChain: 'midnight-preprod';
  destinationChain: 'base-sepolia' | 'ethereum-sepolia';
  senderContract: string;
  receiverContract: string;
  action: ConsumerAction;
  payload: {
    userAddress: string;
    nullifier: string;
    tier: number;
    timestamp: number;
    chainId: number;
  };
  relayerOracle: string;
  relayerSignature: string;
  nonce: number;
  proofReceipt: {
    midnightTxHash: string;
    blockHeight: number;
    zkProofSummary: string;
  };
}

export interface RelayResponse {
  success: boolean;
  packet: ViaLabsCrossChainPacket;
  result: {
    success: boolean;
    action: ConsumerAction;
    evmTxHash: string;
    destinationChain: string;
    targetContract: string;
    gasUsed: string;
    timestamp: number;
    benefitsSummary: {
      borrowBonus: string;
      aprDiscount: string;
      rentalPassportIssued: boolean;
      otcAccessGranted: boolean;
    };
  };
}
