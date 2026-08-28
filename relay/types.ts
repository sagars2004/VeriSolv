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
  sourceChain: 'midnight-preprod';
  destinationChain: 'base-sepolia' | 'ethereum-sepolia';
  senderContract: string;
  receiverContract: string;
  action: 'APPLY_SOLVENCY_BOOST' | 'MINT_RENTAL_PASSPORT';
  payload: {
    userAddress: string;
    nullifier: string;
    tier: number;
    timestamp: number;
  };
  relayerSignature: string;
  nonce: number;
}

export interface RelayResult {
  success: boolean;
  evmTxHash?: string;
  error?: string;
  gasUsed?: string;
  timestamp: number;
}
