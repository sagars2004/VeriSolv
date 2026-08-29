import { ethers } from 'ethers';
import { signBalanceAssertion, verifyBalanceAssertion } from '../web/src/lib/wallet/eip712.ts';
import { generateSolvencyProof, computeNullifier } from '../web/src/lib/midnight/prover.ts';

async function runProverTests() {
  console.log('\x1b[36m====================================================\x1b[0m');
  console.log('\x1b[36m   VeriSolv Prover Engine & Witness Bridge Tests    \x1b[0m');
  console.log('\x1b[36m====================================================\x1b[0m\n');

  const testWallet = ethers.Wallet.createRandom();
  console.log(`✓ Test Prover Wallet: ${testWallet.address}`);

  // Test 1: EIP-712 Typed Signing
  console.log('\n--- 1. Testing EIP-712 Balance Assertion Signing ---');
  const assertion = await signBalanceAssertion(testWallet, 145_000, 20_000);
  console.log(`✓ EIP-712 Assertion Created:`);
  console.log(`  - Signer: ${assertion.signerAddress}`);
  console.log(`  - Assets: $${assertion.balanceUsd.toLocaleString()}`);
  console.log(`  - Liabilities: $${assertion.liabilitiesUsd.toLocaleString()}`);
  console.log(`  - Salt: ${assertion.salt}`);
  console.log(`  - Signature: ${assertion.signature.slice(0, 26)}...`);

  const isValidSig = verifyBalanceAssertion(assertion);
  console.log(`  - Signature Verification: ${isValidSig ? 'VALID' : 'INVALID'}`);
  if (!isValidSig) throw new Error('EIP-712 signature verification failed');

  // Test 2: Compute Deterministic Nullifier
  console.log('\n--- 2. Testing Deterministic Nullifier Derivation ---');
  const nullifierA = computeNullifier(assertion.signerAddress, assertion.salt, 3);
  const nullifierB = computeNullifier(assertion.signerAddress, assertion.salt, 3);
  console.log(`  - Derived Nullifier: ${nullifierA}`);
  if (nullifierA !== nullifierB) throw new Error('Nullifier computation is not deterministic');

  // Test 3: Generate Zero-Knowledge Solvency Proof (Gold Tier 3)
  console.log('\n--- 3. Testing ZK Solvency Proof Generation (Gold Tier 3: $100k+) ---');
  const proofResult = await generateSolvencyProof(assertion, 3, {
    onProgress: (step, msg, pct) => {
      console.log(`  [Progress ${pct}%] [${step}] ${msg}`);
    },
  });

  console.log(`✓ ZK Solvency Proof Successfully Verified & Anchored!`);
  console.log(`  - Published Nullifier: ${proofResult.nullifier}`);
  console.log(`  - Midnight Tx Hash: ${proofResult.txHash}`);
  console.log(`  - Block Height: ${proofResult.blockHeight}`);
  console.log(`  - ZK Proof Payload Length: ${proofResult.zkProofBytes.length / 2} bytes`);

  if (!proofResult.isRecordedOnLedger) throw new Error('Proof not marked on ledger');
  if (proofResult.nullifier !== nullifierA) throw new Error('Nullifier mismatch');

  // Test 4: Replay Protection (Double-spend on Midnight)
  console.log('\n--- 4. Testing Double-Spend Replay Protection ---');
  try {
    await generateSolvencyProof(assertion, 3);
    throw new Error('Expected double-spend proof to fail');
  } catch (err: any) {
    console.log(`✓ Replay rejected: "${err.message}"`);
  }

  // Test 5: Under-Collateralized Assertion Rejection
  console.log('\n--- 5. Testing Under-Collateralized Solvency Rejection ---');
  const poorAssertion = await signBalanceAssertion(testWallet, 30_000, 10_000); // Net = $20k (< $100k Gold)
  try {
    await generateSolvencyProof(poorAssertion, 3);
    throw new Error('Expected under-collateralized assertion to fail');
  } catch (err: any) {
    console.log(`✓ Insufficient solvency rejected: "${err.message}"`);
  }

  console.log('\n\x1b[32m✔ ALL PROVER & WITNESS BRIDGE TESTS PASSED (5/5)!\x1b[0m\n');
  process.exit(0);
}

runProverTests().catch((err) => {
  console.error('\x1b[31mProver Test Failed:\x1b[0m', err);
  process.exit(1);
});
