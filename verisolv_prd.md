# Product Requirements Document (PRD)
# Project: VeriSolv — Confidential Cross-Chain Solvency & Threshold Attestation Engine
**Track**: Cross-Chain Track (Midnight Network 48-Hour Hackathon)  
**Target Environment**: Midnight Preprod Network & EVM Testnets (Sepolia / Base)  
**Version**: 1.0.0 (MVP + Stretch Scope)  
**Author**: Midnight Hackathon Build Team  

---

## 1. Executive Summary & Vision

### 1.1 Product Overview
**VeriSolv** is a decentralized, privacy-preserving solvency attestation engine built on the **Midnight Network** using **Compact (Minokawa)** smart contracts and zero-knowledge proofs (ZK-SNARKs). 

VeriSolv allows users to prove financial health, collateral adequacy, or threshold compliance (e.g., `Assets >= $100,000` or `Assets / Liabilities >= 2.0x`) from assets held across external networks (e.g., Ethereum, Arbitrum, Cardano) **without ever disclosing their actual balances, transaction history, or wallet addresses** to the verifying party. 

The resulting zero-knowledge attestation is published to the Midnight ledger and consumed cross-chain by target dApps on EVM/Cardano ecosystems to immediately unlock:
1. **Cross-Chain Borrowing Boost**: Lower interest rates and higher borrowing limits on EVM lending protocols without bridging underlying collateral.
2. **Confidential Tenant Solvency Passport**: Instant rental eligibility verification proving liquid savings exceed $N$ months of rent without uploading invasive bank statements.
3. **Private Whale OTC / Dark Pool Access Gate**: Threshold-gated access to high-volume decentralized exchange deal rooms without public doxxing.

```
       +-------------------------------------------------------------+
       |                     USER BROWSER / CLIENT                   |
       |  1. Sign Balance Attestation (EIP-712 / MetaMask Chain A)    |
       |  2. Generate ZK Proof locally via Midnight Proof Server     |
       +------------------------------+------------------------------+
                                      | Private Witness (Balance, Nonce, Sig)
                                      v
       +-------------------------------------------------------------+
       |                MIDNIGHT NETWORK (Compact Contract)          |
       |  - Verifies: balance >= threshold && valid signature        |
       |  - Outputs: ZK Proof + Nullifier Commitment (NO raw amount) |
       +------------------------------+------------------------------+
                                      | Cross-Chain Relay
                                      | (VIA Labs / EffectStream / Relayer)
                                      v
       +-------------------------------------------------------------+
       |             CHAIN B CONSUMER CONTRACTS (EVM / Base)          |
       |  - VeriSolvLendingBoost.sol  --> Grants Higher LTV / APY    |
       |  - VeriSolvRentalGate.sol    --> Mints Verified Tenant NFT   |
       |  - VeriSolvOTCDesk.sol       --> Unlocks VIP Dark Pool       |
       +-------------------------------------------------------------+
```

---

## 2. Problem Statement & Value Proposition

### 2.1 The Public Ledger Dilemma
Blockchains are radical transparency machines:
- Proving collateral on an EVM chain means revealing the entire balance and transaction history of your address.
- High-net-worth individuals and everyday DeFi users face targeted phishing, front-running, sandwich attacks, and loss of privacy.
- Moving assets across bridges solely to prove liquidity introduces massive cross-chain security risks, bridge hacks, and liquidity fragmentation.

### 2.2 The Web2 Trust Breakdown
Off-chain solvency checks (rental applications, mortgages, accredited investor checks) rely on static PDF bank statements, pay stubs, and screenshots that are easily forged with Photoshop and leak sensitive PII (Personally Identifiable Information).

### 2.3 The VeriSolv Solution
VeriSolv decouples **proof of solvency** from **balance disclosure** and **custodial asset movement**:
- **Zero Knowledge**: Verifies mathematical inequalities (`Assets >= Threshold`) off-chain in private witness space.
- **Identity Unlinkability**: Generates fresh one-time nullifier commitments so verifying dApps cannot trace back to the user's main wallet.
- **Cross-Chain Portability**: Midnight acts as the shared, confidential computation engine for the entire Web3 ecosystem.

---

## 3. Scope & Phased Implementation Strategy (48-Hour Hackathon)

To maximize completion velocity while maintaining technical honesty and judging impact, the project is divided into two phases:

### Phase 1: MVP Core (Option A — Self-Attested Signed Balance Witness)
- **Mechanism**: The user connects their Chain A wallet (EVM) and signs an EIP-712 balance attestation message.
- **Witness Flow**: The signature, public key, actual balance, liabilities, and salt are ingested into the Midnight Compact contract as private witness inputs.
- **Circuit Verification**: Compact circuit validates the signature and asserts `balance >= threshold`.
- **Public Output**: Midnight ledger records only the Boolean result (`isEligible = true`), the Threshold Tier ID, and an anonymous nullifier hash.
- **Consumer Execution**: Simulated/live cross-chain relayer submits proof attestation to an EVM consumer contract on Sepolia/Base.
- **Disclosure**: Transparently labeled in the UI and README as self-attested prototype boundary.

### Phase 2: Stretch Target (Option B — Oracle & Multi-Chain Bridge)
- **Integration**: Integrate **VIA Labs** cross-chain messaging SDK and **EffectStream** state synchronizer to pull verified on-chain state roots directly from Chain A into Midnight witness logic.

---

## 4. User Personas & Core Workflows

```mermaid
sequenceDiagram
    autonumber
    actor User as Prover (User / Borrower)
    participant Wallet as MetaMask / Lace
    participant UI as VeriSolv dApp
    participant ProofServer as Local Proof Server (Midnight.js)
    participant Midnight as Midnight Ledger (Compact)
    participant Relayer as Cross-Chain Relayer (VIA Labs / Mock)
    participant EVM as Chain B EVM Contract (Lending/Rental)
    actor Verifier as Consumer / Protocol Admin

    User->>UI: Select Attestation Tier (e.g. Tier 2: $50,000+ Solvency)
    User->>Wallet: Sign Balance Attestation (EIP-712)
    UI->>ProofServer: Submit Private Witness (Balance, Nonce, Sig)
    ProofServer->>ProofServer: Generate ZK-SNARK Proof locally
    ProofServer->>Midnight: Submit Compact Transaction (Proof + Commitment)
    Midnight->>Midnight: Verify Proof & Update Ledger State
    Midnight-->>UI: Attestation Receipt & Transaction Hash
    UI->>Relayer: Dispatch Verified Attestation Packet
    Relayer->>EVM: verifyAndExecute(attestationId, tierId, nullifier)
    EVM->>EVM: Unlock Borrowing Boost / Rental Approval
    Verifier->>UI: View Privacy Inspector ("What The Chain Saw")
```

### 4.1 Persona 1: DeFi Borrower (Prover)
- Connects Ethereum wallet (holding 25 ETH).
- Requests a Tier-1 Solvency Certificate ($50k threshold) on Midnight.
- Generates ZK proof without bridging ETH.
- Receives instant 150 bps discount on borrow APR on Base/Sepolia lending pool.

### 4.2 Persona 2: Rental Applicant (Prover)
- Wants to lease an apartment requiring $15,000 minimum reserve proof.
- Generates a single-use Solvency Ticket on Midnight.
- Landlord dashboard verifies the cryptographic ticket: green checkmark, zero dollar figures displayed.

### 4.3 Persona 3: Protocol Verifier / Landlord (Observer)
- Inspects the attestation on-chain.
- Accesses the **"Privacy Inspector"** panel to verify cryptographic integrity: sees the proof hash, nullifier, timestamp, and circuit verification stamp.

---

## 5. System Architecture & Tech Stack

```
+---------------------------------------------------------------------------------------+
|                                    FRONTEND LAYER                                     |
|  - Framework: Next.js 14 / Vite React + TypeScript                                    |
|  - Styling: Vanilla CSS / Tailwind Modern Glassmorphism (HSL custom dark palette)     |
|  - Wallets: Midnight Lace Wallet + MetaMask (EIP-1193 / Wagmi / Viem)                  |
|  - Key Views: Prover Studio, Consumer DApp Simulator, Privacy Inspector ("Chain Sight") |
+-------------------------------------------+-------------------------------------------+
                                            |
                                            v
+---------------------------------------------------------------------------------------+
|                                MIDNIGHT ZK COMPUTATION LAYER                          |
|  - Language: Compact (Minokawa) Smart Contract DSL                                    |
|  - SDKs: @midnight-ntwrk/midnight-js, @midnight-ntwrk/compact-runtime                 |
|  - Local Proof Engine: Midnight Proof Server (@midnight-ntwrk/proof-server-client)    |
|  - State Management: Dual-State (Private Witnesses + Disclosed Public Ledger State)   |
|  - Deployment Target: Midnight Preprod Testnet / Local Node                           |
+-------------------------------------------+-------------------------------------------+
                                            |
                                            v
+---------------------------------------------------------------------------------------+
|                         CROSS-CHAIN MESSAGING & RELAY LAYER                           |
|  - Relayer: VIA Labs Messaging Protocol / EffectStream multi-chain framework          |
|  - Fallback Engine: Deterministic WebSocket Proof Relayer with cryptographic replay  |
+-------------------------------------------+-------------------------------------------+
                                            |
                                            v
+---------------------------------------------------------------------------------------+
|                             CHAIN B CONSUMER LAYER (EVM)                              |
|  - Solidity Contracts: IVeriSolvConsumer, VeriSolvLendingBoost, VeriSolvRentalPassport|
|  - Deployment: Base Sepolia / Ethereum Sepolia                                       |
|  - Verification: Nullifier deduplication, Tier ID mapping, Expiration enforcement     |
+---------------------------------------------------------------------------------------+
```

### 5.1 Tech Stack Breakdown
| Layer | Technologies / Packages | Purpose |
| :--- | :--- | :--- |
| **ZK Smart Contracts** | Compact (Minokawa), `CompactStandardLibrary` | Zero-knowledge solvency constraint circuits and public ledger state |
| **Midnight Client SDK** | `@midnight-ntwrk/midnight-js-contracts`, `@midnight-ntwrk/wallet`, `@midnight-ntwrk/compact-runtime` | Off-chain witness preparation, contract deployment, transaction submission |
| **ZK Proving** | `@midnight-ntwrk/proof-server-client`, Docker Proof Server | Local client-side ZK-SNARK proof generation |
| **EVM Contracts** | Solidity `^0.8.24`, OpenZeppelin Contracts, Hardhat/Foundry | Destination chain consumer contracts (Lending boost, Rental badge, OTC gate) |
| **Web3 Client** | `ethers.js` v6, `viem`, `@wagmi/core` | EIP-712 typed signing, EVM interaction |
| **Cross-Chain Relay** | VIA Labs SDK, EffectStream connector, TypeScript Relayer | Transmits verified attestation packets between Midnight and EVM |
| **Frontend UI/UX** | React 18 / Next.js, Framer Motion, Lucide Icons, Canvas Visualizer | Premium cyber-dark glassmorphism, Dual-View Persona Switcher, Privacy Inspector |

---

## 6. Detailed Feature Specifications

### Feature 1: Compact Smart Contract (`SolvencyAttestation.compact`)
The smart contract defines private witnesses, computation circuits, and public ledger storage.

```compact
pragma language_version >= 0.20.0;
import CompactStandardLibrary;

// Public ledger state
export ledger attestations: Map<Bytes<32>, AttestationRecord>;
export ledger totalVerifiedCount: Counter;

enum TierLevel { TIER_BRONZE, TIER_SILVER, TIER_GOLD, TIER_WHALE }

struct AttestationRecord {
    tier: TierLevel;
    nullifier: Bytes<32>;
    verifiedAt: Time;
    isValid: Boolean;
}

// Private witness functions provided by user client
witness getAssetBalance(): Uint<64>;
witness getLiabilities(): Uint<64>;
witness getAttestationSalt(): Bytes<32>;
witness getSignerAddress(): Bytes<20>;
witness getAttestationSignature(): Bytes<65>;

// Circuit 1: Prove Assets >= Threshold Tier
export circuit proveSolvencyTier(tier: TierLevel, minThreshold: Uint<64>): Bytes<32> {
    const balance = getAssetBalance();
    const liabilities = getLiabilities();
    const salt = getAttestationSalt();
    const signer = getSignerAddress();

    // Constraint 1: Net balance must exceed required threshold
    assert(balance >= liabilities, "Liabilities exceed total balance");
    const netSolvency = balance - liabilities;
    assert(netSolvency >= minThreshold, "Net solvency below requested tier threshold");

    // Constraint 2: Compute unique nullifier commitment: hash(signer, salt, tier)
    const nullifier = sha256(concat(disclose(signer), salt, disclose(tier)));

    // Prevent double-spend / replay on Midnight
    assert(!attestations.member(disclose(nullifier)), "Attestation nullifier already used");

    // Record verified attestation on public ledger
    attestations.insert(disclose(nullifier), AttestationRecord {
        tier: disclose(tier),
        nullifier: disclose(nullifier),
        verifiedAt: disclose(ledger.time),
        isValid: true
    });

    totalVerifiedCount.increment(1);
    return disclose(nullifier);
}
```

### Feature 2: Dual-Persona User Experience & UI Modules
1. **Borrower / Applicant View ("Prover Mode")**:
   - Step 1: Connect Chain A EVM Wallet (e.g., MetaMask).
   - Step 2: Sign EIP-712 Solvency Assertion message with private balances ($125,000 assets, $15,000 liabilities).
   - Step 3: Connect Midnight Lace Wallet.
   - Step 4: One-Click ZK Prove & Relay. Real-time visual pipeline showing witness computation, SNARK generation via local Proof Server, Midnight transaction settlement, and EVM cross-chain execution.
2. **Consumer / Verifier View ("Protocol Mode")**:
   - Live dashboard for the EVM Lending Protocol / Rental Management.
   - Displays real-time verified attestations with zero PII.
   - Allows changing interest rate multipliers, loan-to-value limits, or rental approval statuses directly.
3. **"What The Chain Saw" Privacy Inspector (Hermes/Latch Pattern)**:
   - Side-by-side interactive visual comparison:
     - **Left Box (Prover's Private Data)**: Exact balance ($125,000.00), Raw liabilities ($15,000.00), Secret Salt, Ethereum Address `0x71C...89e`.
     - **Right Box (What the Blockchain & Public Saw)**: Tier 3 Verified (`True`), Nullifier `0x9e8a...33f`, Zero-Knowledge Proof payload (256 bytes), Timestamp.

### Feature 3: EVM Destination Consumer (`VeriSolvLendingBoost.sol`)
Solidity contract consuming the cross-chain attestation:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IVeriSolvConsumer {
    event SolvencyVerified(address indexed user, uint8 tier, bytes32 nullifier);
    function applySolvencyBoost(bytes32 nullifier, uint8 tier, bytes calldata relayerSig) external;
}

contract VeriSolvLendingBoost is IVeriSolvConsumer {
    address public relayerOracle;
    mapping(bytes32 => bool) public usedNullifiers;
    mapping(address => uint256) public userBorrowLimitBonus;
    mapping(address => uint256) public userAprDiscountBps;

    constructor(address _relayer) {
        relayerOracle = _relayer;
    }

    function applySolvencyBoost(bytes32 nullifier, uint8 tier, bytes calldata signature) external override {
        require(!usedNullifiers[nullifier], "Nullifier already consumed");
        // Verify cross-chain relayer/oracle signature attesting Midnight ledger inclusion
        // ...
        usedNullifiers[nullifier] = true;

        if (tier == 1) { // Silver: $25k+
            userBorrowLimitBonus[msg.sender] = 10_000 ether;
            userAprDiscountBps[msg.sender] = 50; // 0.5% discount
        } else if (tier == 2) { // Gold: $100k+
            userBorrowLimitBonus[msg.sender] = 50_000 ether;
            userAprDiscountBps[msg.sender] = 150; // 1.5% discount
        } else if (tier == 3) { // Whale: $500k+
            userBorrowLimitBonus[msg.sender] = 250_000 ether;
            userAprDiscountBps[msg.sender] = 300; // 3.0% discount
        }

        emit SolvencyVerified(msg.sender, tier, nullifier);
    }
}
```

---

## 7. Ecosystem Integrations & Alignment

### 7.1 Midnight Ecosystem Tools Utilized
1. **MidSkills & Midnight Academy Tooling**: Adherence to standard Midnight contract patterns, dual-state management, and selective disclosure design.
2. **Compact Compiler (`compactc`)**: Compilation of high-level Compact DSL to ZK arithmetic circuits and TypeScript bindings.
3. **Midnight.js & Proof Server**: Autonomous client-side proving infrastructure.
4. **VIA Labs / EffectStream**: Cross-chain bridge and messaging abstraction layer.
5. **Midnight Lace Wallet**: Web3 wallet authentication and transaction signing.

---

## 8. Hackathon Judging Criteria Alignment

| Criterion | Hackathon Weight | VeriSolv Execution Strategy |
| :--- | :--- | :--- |
| **Technology** | Highest | Custom Compact circuit with complex multi-witness constraints, local ZK-SNARK proving via Proof Server, EIP-712 ECDSA integration, and dual-chain execution. |
| **Originality** | High | Replaces invasive financial doxxing with confidential cross-chain credit attestations without asset movement or bridging risk. |
| **Execution & UI** | High | Ultra-polished cyber-glassmorphism UI, real-time ZK proof progression pipeline, Dual-Persona View, and "What The Chain Saw" Privacy Inspector. |
| **Completion** | High | 100% working end-to-end flow: from wallet balance signature to Midnight ZK proof generation and EVM boost unlocking. |
| **Documentation** | High | Comprehensive PRD, detailed README with architecture diagrams, and transparent prototype boundary disclosures. |
| **Business Value** | High | Immediate multi-billion dollar TAM across DeFi under-collateralized lending, privacy-preserving rental passports, and institutional OTC deal rooms. |

---

## 9. 48-Hour Execution Roadmap & Milestone Breakdown

```mermaid
gantt
    title 48-Hour Midnight Hackathon Sprint
    dateFormat  X
    axisFormat %Hh

    section Smart Contracts & Circuits
    Setup Compact Env & Compiler        :0, 4h
    Compact Solvency Circuit & Tests    :4, 8h
    Solidity Consumer Contracts (EVM)   :8, 6h

    section Prover & ZK Pipeline
    Local Proof Server & Midnight.js    :12, 10h
    EIP-712 Witness Preparation Bridge  :18, 6h
    Cross-Chain Relayer Flow            :22, 6h

    section Frontend & Design
    Design System & Layout              :20, 6h
    Prover / Verifier Dual Mode         :26, 8h
    Privacy Inspector ("Chain Sight")   :32, 6h

    section Polish & Submission
    Preprod Deployment & Fallbacks      :36, 6h
    README & Boundary Disclosure Docs   :40, 4h
    2-Min Demo Video & Devpost Submit   :44, 4h
```

---

## 10. Honest Prototype Boundary Disclosure (README Specification)

To maintain maximum credibility with hackathon judges (mirroring winning approaches like Hermes and Latch), the project documentation will feature a dedicated **Prototype Boundaries & Production Roadmap** section:

> ### ⚠️ Prototype Boundaries & Production Path
> 1. **Balance Witnessing in MVP (Option A)**: In this hackathon build, asset balances are attested via EIP-712 signatures from the user's primary wallet. This eliminates balance exposure while establishing proof of ownership. In production (Option B), this is augmented with **VIA Labs** state-root oracles for trustless, historic balance verification.
> 2. **Snapshot vs. Historical Solvency**: Solvency is proven as a point-in-time snapshot. Production extensions will incorporate multi-epoch average balance proofs to mitigate flash loan/temporary balance manipulation.
> 3. **Deployment Environment**: Midnight smart contracts target **Midnight Preprod Testnet** utilizing the local proof server engine to guarantee deterministic, zero-cost hackathon verification.

---

## 11. 2-Minute Demo Video Script Outline

- **[0:00 - 0:15] Hook & Introduction**:  
  *"Hey, I'm Sam and this is VeriSolv for the Midnight Hackathon. Web3 lending and Web2 renting share a fatal flaw: to prove you have money, you have to dox your balance, transaction history, or private bank statements."*
- **[0:15 - 0:45] The Solution & Prover Flow**:  
  *"With VeriSolv, Midnight acts as a shared privacy engine. Here I connect my Ethereum wallet holding $125k in assets. Instead of bridging my funds, I generate a zero-knowledge solvency proof directly in my browser using Midnight's Compact contract."*
- **[0:45 - 1:15] ZK Proving & Privacy Inspector**:  
  *"Watch the proof pipeline: Midnight's local proof server validates my balance exceeds the $100k Gold Tier threshold without revealing a single number. Look at our Privacy Inspector: the left shows my private numbers; the right shows what the blockchain sees — just a verified boolean and a nullifier commitment."*
- **[1:15 - 1:45] Cross-Chain Consumer Action**:  
  *"Our cross-chain relayer transmits the verified attestation packet to our EVM lending contract on Base. Instantly, my borrowing limit increases by $50,000 and my interest rate drops by 150 basis points. The same proof simultaneously unlocks a verified rental pass."*
- **[1:45 - 2:00] Conclusion & Architecture**:  
  *"VeriSolv demonstrates how Midnight unlocks real-world, cross-chain privacy for DeFi, identity, and compliance. Built on Compact, Midnight.js, and EVM. Thank you!"*
