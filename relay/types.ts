export type ConsumerAction = 'APPLY_SOLVENCY_BOOST' | 'MINT_RENTAL_PASSPORT' | 'UNLOCK_VIP_OTC';

export interface MidnightAttestationPayload {
  attestationId: string;
  nullifier: string;
  tier: number;
  tierName: 'Bronze' | 'Silver' | 'Gold' | 'Whale';
  minThresholdUsd: number;
  userAddress: string;
  midnightTxHash: string;
  timestamp: number;
  blockHeight?: number;
}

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

export interface RelayResult {
  success: boolean;
  action: ConsumerAction;
  evmTxHash?: string;
  destinationChain: string;
  targetContract: string;
  error?: string;
  gasUsed?: string;
  timestamp: number;
  benefitsSummary?: {
    borrowBonus?: string;
    aprDiscount?: string;
    rentalPassportIssued?: boolean;
    otcAccessGranted?: boolean;
  };
}
