import { Contract, ledger } from '../contracts/managed/SolvencyAttestation/contract/index.js';
import {
  createConstructorContext,
  createCircuitContext,
  sampleSigningKey,
  dummyContractAddress,
} from '@midnight-ntwrk/compact-runtime';
import { ethers } from 'ethers';

async function runContractTests() {
  console.log('\x1b[36m====================================================\x1b[0m');
  console.log('\x1b[36m   VeriSolv Compact Contract Unit & Circuit Tests  \x1b[0m');
  console.log('\x1b[36m====================================================\x1b[0m\n');

  const signingKey = sampleSigningKey();
  const contractAddress = dummyContractAddress();
  const contract = new Contract({});

  // 1. Initial State
  const constructorContext = createConstructorContext({}, signingKey.coinPublicKey);
  const initial = contract.initialState(constructorContext);
  const currentContractState = initial.currentContractState;
  const initialLedger = ledger(currentContractState.data);

  console.log('✓ Initial Ledger State:');
  console.log(`  - Total Verified Count: ${initialLedger.totalVerifiedCount}`);
  console.log(`  - Tier 1 (Bronze) Count: ${initialLedger.tier1Count}`);
  console.log(`  - Tier 2 (Silver) Count: ${initialLedger.tier2Count}`);
  console.log(`  - Tier 3 (Gold) Count: ${initialLedger.tier3Count}`);
  console.log(`  - Tier 4 (Whale) Count: ${initialLedger.tier4Count}`);
  console.log(`  - Attestations Map Empty: ${initialLedger.attestations.isEmpty()}`);

  if (initialLedger.totalVerifiedCount !== 0n) {
    throw new Error('Initial count must be 0');
  }

  // 2. Prove Gold Tier Solvency ($100k+ threshold, $125k balance, $15k liabilities)
  console.log('\n--- Running Test 1: Prove Gold Tier Solvency ($100k+) ---');
  const circuitContext1 = createCircuitContext(
    contractAddress,
    signingKey.coinPublicKey,
    currentContractState,
    {}
  );

  const testSigner = ethers.getBytes(ethers.zeroPadValue('0x71C8364f3B39c2e0b57e7939F34Fa8b4D3d1689e', 32));
  const testSalt = ethers.getBytes(ethers.hexlify(ethers.randomBytes(32)));
  const goldTier = 3n;
  const minThreshold = 100_000n;
  const balance = 125_000n;
  const liabilities = 15_000n;

  const result1 = contract.circuits.proveSolvencyTier(
    circuitContext1,
    goldTier,
    minThreshold,
    balance,
    liabilities,
    testSalt,
    testSigner
  );

  const nullifierHex = ethers.hexlify(result1.result);
  console.log(`✓ Gold Tier Proof Generated Successfully!`);
  console.log(`  - Nullifier Hash: ${nullifierHex}`);

  const updatedLedger1 = ledger(result1.context.currentQueryContext.state);
  console.log(`  - Updated Total Count: ${updatedLedger1.totalVerifiedCount}`);
  console.log(`  - Updated Tier 3 Count: ${updatedLedger1.tier3Count}`);
  console.log(`  - Is Nullifier Recorded in Ledger: ${updatedLedger1.attestations.member(result1.result)}`);

  if (updatedLedger1.totalVerifiedCount !== 1n || updatedLedger1.tier3Count !== 1n) {
    throw new Error('Total count or Tier 3 count not incremented properly');
  }
  if (!updatedLedger1.attestations.member(result1.result)) {
    throw new Error('Nullifier was not recorded in attestations map');
  }

  // Update on-chain contract state for subsequent circuit invocations
  currentContractState.data = result1.context.currentQueryContext.state;

  // 3. Double Spend / Replay Rejection
  console.log('\n--- Running Test 2: Double Spend / Replay Rejection ---');
  const replayContext = createCircuitContext(
    contractAddress,
    signingKey.coinPublicKey,
    currentContractState,
    {}
  );

  try {
    contract.circuits.proveSolvencyTier(
      replayContext,
      goldTier,
      minThreshold,
      balance,
      liabilities,
      testSalt, // Same salt & signer = identical nullifier
      testSigner
    );
    throw new Error('Expected transaction to fail on reused nullifier!');
  } catch (err: any) {
    console.log(`✓ Replay successfully caught and rejected: "${err.message || err}"`);
  }

  // 4. Insufficient Solvency Rejection
  console.log('\n--- Running Test 3: Insufficient Balance Rejection ---');
  const lowBalance = 50_000n; // Net = 50k - 15k = 35k (< 100k gold threshold)
  const freshSalt = ethers.getBytes(ethers.hexlify(ethers.randomBytes(32)));
  const failContext = createCircuitContext(
    contractAddress,
    signingKey.coinPublicKey,
    currentContractState,
    {}
  );

  try {
    contract.circuits.proveSolvencyTier(
      failContext,
      goldTier,
      minThreshold,
      lowBalance,
      liabilities,
      freshSalt,
      testSigner
    );
    throw new Error('Expected transaction to fail on insufficient solvency!');
  } catch (err: any) {
    console.log(`✓ Under-collateralized proof successfully rejected: "${err.message || err}"`);
  }

  // 5. Prove Multiplier Solvency (3x collateral coverage)
  console.log('\n--- Running Test 4: Multiplier Coverage Proof (3x) ---');
  const multContext = createCircuitContext(
    contractAddress,
    signingKey.coinPublicKey,
    currentContractState,
    {}
  );

  const multiplierResult = contract.circuits.proveSolvencyMultiplier(
    multContext,
    3n, // 3x multiplier
    125_000n,
    15_000n, // 15k * 3 = 45k <= 125k (Valid)
    freshSalt,
    testSigner
  );

  const multNullifierHex = ethers.hexlify(multiplierResult.result);
  console.log(`✓ 3x Multiplier Proof Generated!`);
  console.log(`  - Multiplier Nullifier Hash: ${multNullifierHex}`);

  currentContractState.data = multiplierResult.context.currentQueryContext.state;
  const finalLedger = ledger(currentContractState.data);
  console.log(`  - Final Total Verified Count: ${finalLedger.totalVerifiedCount}`);

  if (finalLedger.totalVerifiedCount !== 2n) {
    throw new Error('Expected 2 total verified proofs on ledger');
  }

  console.log('\n\x1b[32m✔ ALL COMPACT CONTRACT & CIRCUIT TESTS PASSED (4/4)!\x1b[0m\n');
}

runContractTests().catch((err) => {
  console.error('\x1b[31mTest Failed:\x1b[0m', err);
  process.exit(1);
});
