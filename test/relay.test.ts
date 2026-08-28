process.env.NODE_ENV = 'test';

import { ethers } from 'ethers';
import { processRelayRequest } from '../relay/index.ts';
import { dispatchCrossChainRelay } from '../web/src/lib/relay/client.ts';
import { MidnightProofResult } from '../web/src/types/index.ts';

async function runRelayTests() {
  console.log('\x1b[36m====================================================\x1b[0m');
  console.log('\x1b[36m   VeriSolv Cross-Chain Relayer & VIA Labs Tests    \x1b[0m');
  console.log('\x1b[36m====================================================\x1b[0m\n');

  const testUser = '0x71C8364f3b39c2e0B57e7939f34FA8B4D3d1689E';
  const testNullifier = ethers.hexlify(ethers.randomBytes(32));
  const testTimestamp = Math.floor(Date.now() / 1000);

  const mockAttestation = {
    attestationId: 'attest_gold_001',
    nullifier: testNullifier,
    tier: 3,
    tierName: 'Gold' as const,
    minThresholdUsd: 100_000,
    userAddress: testUser,
    midnightTxHash: 'midnight_tx_8a92b37c19fe02847a61d',
    timestamp: testTimestamp,
    blockHeight: 1842955,
  };

  // Test 1: Lending Boost Relay Packet Creation
  console.log('--- 1. Testing Lending Boost Relay Packet (Gold Tier 3) ---');
  const { packet, result } = await processRelayRequest(mockAttestation, 'APPLY_SOLVENCY_BOOST', 84532);

  console.log('✓ VIA Labs Packet Created:');
  console.log(`  - Protocol: ${packet.protocol}`);
  console.log(`  - Source -> Destination: ${packet.sourceChain} -> ${packet.destinationChain}`);
  console.log(`  - Target Contract: ${packet.receiverContract}`);
  console.log(`  - Relayer Oracle Address: ${packet.relayerOracle}`);
  console.log(`  - Relayer Signature: ${packet.relayerSignature.slice(0, 26)}...`);

  // Verify Oracle Signature
  const packedHash = ethers.keccak256(
    ethers.solidityPacked(
      ['address', 'bytes32', 'uint8', 'uint256', 'uint256'],
      [testUser, testNullifier, 3, testTimestamp, 84532]
    )
  );
  const recoveredOracle = ethers.verifyMessage(ethers.getBytes(packedHash), packet.relayerSignature);
  console.log(`  - Recovered Oracle: ${recoveredOracle}`);

  if (recoveredOracle.toLowerCase() !== packet.relayerOracle.toLowerCase()) {
    throw new Error('Oracle signature recovery mismatch');
  }

  console.log(`✓ Relay Execution Result:`);
  console.log(`  - EVM Tx Hash: ${result.evmTxHash}`);
  console.log(`  - Borrow Bonus: ${result.benefitsSummary?.borrowBonus}`);
  console.log(`  - APR Discount: ${result.benefitsSummary?.aprDiscount}`);

  if (result.benefitsSummary?.borrowBonus !== '+$75,000 Limit') throw new Error('Incorrect borrow bonus');

  // Test 2: Rental Passport Relay
  console.log('\n--- 2. Testing Rental Solvency Passport Relay ---');
  const rentalRelay = await processRelayRequest(mockAttestation, 'MINT_RENTAL_PASSPORT', 84532);
  console.log(`✓ Rental Passport Relayed!`);
  console.log(`  - Target Contract: ${rentalRelay.packet.receiverContract}`);
  console.log(`  - Rental Passport Issued: ${rentalRelay.result.benefitsSummary?.rentalPassportIssued}`);

  if (!rentalRelay.result.benefitsSummary?.rentalPassportIssued) {
    throw new Error('Rental passport not marked as issued');
  }

  // Test 3: Whale OTC VIP Gate Relay
  console.log('\n--- 3. Testing Whale OTC VIP Gate Relay ---');
  const mockWhaleAttestation = {
    ...mockAttestation,
    tier: 4,
    tierName: 'Whale' as const,
    minThresholdUsd: 500_000,
  };
  const whaleRelay = await processRelayRequest(mockWhaleAttestation, 'UNLOCK_VIP_OTC', 84532);
  console.log(`✓ Whale VIP Room Relayed!`);
  console.log(`  - OTC Access Granted: ${whaleRelay.result.benefitsSummary?.otcAccessGranted}`);

  if (!whaleRelay.result.benefitsSummary?.otcAccessGranted) {
    throw new Error('Whale OTC access not granted for Tier 4');
  }

  // Test 4: Client-side Dispatcher Fallback Bridge
  console.log('\n--- 4. Testing Client-Side Relay Dispatcher ---');
  const mockProofResult: MidnightProofResult = {
    nullifier: testNullifier,
    tier: 3,
    minThreshold: 100_000,
    txHash: 'midnight_tx_8a92b37c19fe02847a61d',
    blockHeight: 1842955,
    timestamp: testTimestamp,
    zkProofBytes: '0x1234',
    isRecordedOnLedger: true,
    rawPrivateData: {
      balance: 145_000,
      liabilities: 20_000,
      salt: '0xabc',
      signer: testUser,
    },
  };

  const clientDispatch = await dispatchCrossChainRelay(mockProofResult, 'APPLY_SOLVENCY_BOOST', 84532);
  console.log(`✓ Client Dispatcher Success!`);
  console.log(`  - EVM Tx Hash: ${clientDispatch.result.evmTxHash}`);
  console.log(`  - Destination: ${clientDispatch.result.destinationChain}`);

  if (!clientDispatch.success || !clientDispatch.result.evmTxHash) {
    throw new Error('Client-side relay dispatch failed');
  }

  console.log('\n\x1b[32m✔ ALL CROSS-CHAIN RELAY & VIA LABS TESTS PASSED (4/4)!\x1b[0m\n');
  process.exit(0);
}

runRelayTests().catch((err) => {
  console.error('\x1b[31mRelay Test Failed:\x1b[0m', err);
  process.exit(1);
});
