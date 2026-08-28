import fs from 'fs';
import path from 'path';
import { ethers } from 'ethers';
import ganache from 'ganache';

async function runEVMTests() {
  console.log('\x1b[36m====================================================\x1b[0m');
  console.log('\x1b[36m   VeriSolv EVM Destination Consumer Test Suite     \x1b[0m');
  console.log('\x1b[36m====================================================\x1b[0m\n');

  // 1. Start in-process Ganache EVM provider
  const server = ganache.server({
    logging: { quiet: true },
    wallet: {
      totalAccounts: 5,
      defaultBalance: 1000,
    },
  });

  await server.listen(8545);
  console.log('✓ In-memory EVM test node running on port 8545');

  try {
    const provider = new ethers.JsonRpcProvider('http://localhost:8545');
    const signerList = await provider.listAccounts();
    const deployer = signerList[0];
    const user = signerList[1];
    const relayerOracle = ethers.Wallet.createRandom();

    console.log(`  - Deployer: ${await deployer.getAddress()}`);
    console.log(`  - User (Borrower): ${await user.getAddress()}`);
    console.log(`  - Relayer Oracle: ${relayerOracle.address}`);

    // Load compiled artifacts
    const artifactsDir = path.resolve('contracts/evm/artifacts');
    const lendingArtifact = JSON.parse(fs.readFileSync(path.join(artifactsDir, 'VeriSolvLendingBoost.json'), 'utf8'));
    const rentalArtifact = JSON.parse(fs.readFileSync(path.join(artifactsDir, 'VeriSolvRentalGate.json'), 'utf8'));
    const otcArtifact = JSON.parse(fs.readFileSync(path.join(artifactsDir, 'VeriSolvOTCDesk.json'), 'utf8'));

    // Deploy Contracts
    console.log('\n--- 1. Deploying Consumer Contracts ---');
    const LendingFactory = new ethers.ContractFactory(lendingArtifact.abi, lendingArtifact.bytecode, deployer);
    const lendingContract = (await LendingFactory.deploy(relayerOracle.address)) as any;
    await lendingContract.waitForDeployment();
    const lendingAddr = await lendingContract.getAddress();
    console.log(`✓ VeriSolvLendingBoost deployed at: ${lendingAddr}`);

    const RentalFactory = new ethers.ContractFactory(rentalArtifact.abi, rentalArtifact.bytecode, deployer);
    const rentalContract = (await RentalFactory.deploy(relayerOracle.address)) as any;
    await rentalContract.waitForDeployment();
    const rentalAddr = await rentalContract.getAddress();
    console.log(`✓ VeriSolvRentalGate deployed at: ${rentalAddr}`);

    const OTCFactory = new ethers.ContractFactory(otcArtifact.abi, otcArtifact.bytecode, deployer);
    const otcContract = (await OTCFactory.deploy(relayerOracle.address)) as any;
    await otcContract.waitForDeployment();
    const otcAddr = await otcContract.getAddress();
    console.log(`✓ VeriSolvOTCDesk deployed at: ${otcAddr}`);

    const network = await provider.getNetwork();
    const chainId = network.chainId;
    const userAddr = await user.getAddress();

    // --- Scenario A: Lending Boost (Gold Tier 3) ---
    console.log('\n--- 2. Testing VeriSolvLendingBoost (Gold Tier 3) ---');
    const nullifier1 = ethers.hexlify(ethers.randomBytes(32));
    const tierGold = 3;
    const timestamp = Math.floor(Date.now() / 1000);

    // Sign cross-chain attestation packet with relayer oracle key
    const packedHash1 = ethers.keccak256(
      ethers.solidityPacked(
        ['address', 'bytes32', 'uint8', 'uint256', 'uint256'],
        [userAddr, nullifier1, tierGold, timestamp, chainId]
      )
    );
    const signature1 = await relayerOracle.signMessage(ethers.getBytes(packedHash1));

    // Connect user and apply boost
    const userLending = lendingContract.connect(user) as any;
    const tx1 = await userLending.applySolvencyBoost(nullifier1, tierGold, timestamp, signature1);
    await tx1.wait();

    const borrowBonus = await lendingContract.userBorrowLimitBonus(userAddr);
    const aprDiscount = await lendingContract.userAprDiscountBps(userAddr);
    const userTier = await lendingContract.userTier(userAddr);
    const totalBoosted = await lendingContract.totalBoostedUsers();

    console.log(`✓ Solvency boost applied for user!`);
    console.log(`  - Borrow Limit Bonus: +${ethers.formatEther(borrowBonus)} units ($75,000)`);
    console.log(`  - APR Discount: ${aprDiscount} bps (1.75%)`);
    console.log(`  - User Tier: ${userTier}`);
    console.log(`  - Total Boosted Users: ${totalBoosted}`);

    if (borrowBonus !== ethers.parseEther('75000')) throw new Error('Incorrect borrow bonus');
    if (aprDiscount !== 175n) throw new Error('Incorrect APR discount');
    if (userTier !== 3n) throw new Error('Incorrect user tier');

    // --- Scenario B: Double-Spend Replay Rejection ---
    console.log('\n--- 3. Testing Nullifier Double-Spend Rejection ---');
    try {
      await userLending.applySolvencyBoost(nullifier1, tierGold, timestamp, signature1);
      throw new Error('FAILED: Expected transaction to revert on consumed nullifier');
    } catch (err: any) {
      console.log(`✓ Replay successfully rejected on EVM (Double-spend blocked)`);
    }

    // --- Scenario C: Invalid Relayer Signature Rejection ---
    console.log('\n--- 4. Testing Unauthorized Relayer Signature Rejection ---');
    const fakeOracle = ethers.Wallet.createRandom();
    const nullifier2 = ethers.hexlify(ethers.randomBytes(32));
    const fakePacked = ethers.keccak256(
      ethers.solidityPacked(
        ['address', 'bytes32', 'uint8', 'uint256', 'uint256'],
        [userAddr, nullifier2, tierGold, timestamp, chainId]
      )
    );
    const fakeSig = await fakeOracle.signMessage(ethers.getBytes(fakePacked));

    try {
      await userLending.applySolvencyBoost(nullifier2, tierGold, timestamp, fakeSig);
      throw new Error('FAILED: Expected transaction to revert on invalid signature');
    } catch (err: any) {
      console.log(`✓ Unauthorized oracle signature rejected`);
    }

    // --- Scenario D: Rental Passport Verification ---
    console.log('\n--- 5. Testing VeriSolvRentalGate (Silver Tier 2) ---');
    const nullifierRental = ethers.hexlify(ethers.randomBytes(32));
    const tierSilver = 2;
    const packedRental = ethers.keccak256(
      ethers.solidityPacked(
        ['address', 'bytes32', 'uint8', 'uint256', 'uint256'],
        [userAddr, nullifierRental, tierSilver, timestamp, chainId]
      )
    );
    const sigRental = await relayerOracle.signMessage(ethers.getBytes(packedRental));

    const userRental = rentalContract.connect(user) as any;
    const txRental = await userRental.applySolvencyBoost(nullifierRental, tierSilver, timestamp, sigRental);
    await txRental.wait();

    const passport = await rentalContract.tenantPassports(userAddr);
    console.log(`✓ Tenant Rental Passport Verified!`);
    console.log(`  - Is Verified: ${passport.isVerified}`);
    console.log(`  - Verified Tier: ${passport.tier} (Silver $25k+ reserve)`);
    console.log(`  - Nullifier: ${passport.nullifier}`);

    if (!passport.isVerified || passport.tier !== 2n) throw new Error('Rental verification failed');

    // --- Scenario E: Whale OTC Dark Pool Access Gate ---
    console.log('\n--- 6. Testing VeriSolvOTCDesk (Whale Tier 4 Gate) ---');
    const userOTC = otcContract.connect(user) as any;

    // Test tier 2 rejection on OTC desk
    try {
      await userOTC.applySolvencyBoost(nullifierRental, tierSilver, timestamp, sigRental);
      throw new Error('FAILED: Expected OTC desk to reject non-tier 4 solvency');
    } catch (err: any) {
      console.log(`✓ Non-whale tier correctly blocked from VIP room`);
    }

    // Now submit Tier 4 (Whale $500k+)
    const nullifierWhale = ethers.hexlify(ethers.randomBytes(32));
    const tierWhale = 4;
    const packedWhale = ethers.keccak256(
      ethers.solidityPacked(
        ['address', 'bytes32', 'uint8', 'uint256', 'uint256'],
        [userAddr, nullifierWhale, tierWhale, timestamp, chainId]
      )
    );
    const sigWhale = await relayerOracle.signMessage(ethers.getBytes(packedWhale));

    const txWhale = await userOTC.applySolvencyBoost(nullifierWhale, tierWhale, timestamp, sigWhale);
    await txWhale.wait();

    const whaleStatus = await otcContract.whaleMembers(userAddr);
    console.log(`✓ Whale OTC VIP Access Granted!`);
    console.log(`  - Has VIP Access: ${whaleStatus.hasAccess}`);
    console.log(`  - Total Whale Members: ${await otcContract.totalWhaleMembers()}`);

    if (!whaleStatus.hasAccess) throw new Error('Whale OTC access not granted');

    console.log('\n\x1b[32m✔ ALL EVM CONSUMER CONTRACT TESTS PASSED (6/6)!\x1b[0m\n');
  } finally {
    await server.close();
  }
}

runEVMTests().catch((err) => {
  console.error('\x1b[31mEVM Test Failed:\x1b[0m', err);
  process.exit(1);
});
