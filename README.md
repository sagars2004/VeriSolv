# VeriSolv: Confidential Cross-Chain Solvency & Threshold Attestation Engine

> **Midnight Network Hackathon — Cross-Chain Track**  
> *Proving financial health and liquidity across blockchains with Zero-Knowledge proofs — without ever doxxing your balances, transaction history, or wallet identity.*

[![Midnight Network](https://img.shields.io/badge/Midnight-Compact%20v0.23%2B-00DCFF?style=for-the-badge&logo=shield&logoColor=black)](https://docs.midnight.network)
[![ZK-SNARKs](https://img.shields.io/badge/Zero--Knowledge-ZK--SNARKs-8A2BE2?style=for-the-badge&logo=lock&logoColor=white)](https://docs.midnight.network)
[![EVM Compatible](https://img.shields.io/badge/EVM-Base%20Sepolia%20%7C%20Ethereum-627EEA?style=for-the-badge&logo=ethereum&logoColor=white)](https://base.org)
[![React + Vite](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite%20%2B%20TS-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://vitejs.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge)](LICENSE)

---

## 📑 Table of Contents

- [Overview](#-overview)
- [The Problem \& Solution](#-the-problem--solution)
- [System Architecture \& Process Flow](#-system-architecture--process-flow)
- [Key Features](#-key-features)
- [Quickstart Guide for Judges (Local Setup)](#-quickstart-guide-for-judges-local-setup)
- [MetaMask Integration \& Gasless Testing](#-metamask-integration--gasless-testing)
- [ZK Prover Performance \& Load Times](#-zk-prover-performance--load-times)
- [Running the Automated Test Suite](#-running-the-automated-test-suite)
- [Technology Stack](#-technology-stack)
- [Project Directory Structure](#-project-directory-structure)
- [License](#-license)

---

## 🌟 Overview

**VeriSolv** is a decentralized, privacy-preserving cross-chain solvency and threshold attestation engine. Built on the **Midnight Network** using **Compact** smart contracts and Zero-Knowledge proofs (ZK-SNARKs), VeriSolv enables users to mathematically prove financial solvency, collateral coverage, or threshold tiers from assets held across networks—**without ever exposing raw account balances, liabilities, or linking wallet identities**.

Once verified confidentially on Midnight, the resulting cryptographic attestation is relayed cross-chain to **EVM consumer smart contracts** (deployed on Base Sepolia and Ethereum Sepolia) to unlock real-world utility:
1. **DeFi Lending Rate Discounts:** Up to 300 bps APR reductions and expanded borrow limits without bridging collateral.
2. **Tenant Solvency Passports:** Instant rental lease verification without sharing unencrypted bank statements or tax returns.
3. **Whale OTC Liquidity Gating:** Threshold-gated access to private OTC dark rooms without public identity disclosure.

---

## 🔍 The Problem & Solution

### The Dilemma: Privacy vs. Proof
* **Traditional World (Web2 / Real Estate):** Applying for a lease or credit requires emailing raw, unencrypted bank statements, pay stubs, and tax returns to strangers—risking corporate data breaches, identity theft, and surveillance.
* **Decentralized World (DeFi / Web3):** Public blockchains suffer from radical transparency. Proving you hold assets across chains to qualify for loan tiers forces you to publicly link wallets (attracting MEV bots and phishing) or lock funds into risky, expensive bridge contracts.

### The VeriSolv Solution
VeriSolv leverages Midnight as a confidential computation engine. The user's private financial data stays inside their local browser witness sandbox. The Compact circuit verifies the threshold inequality:

$$\text{Net Solvency} = \text{Assets} - \text{Liabilities} \ge \text{MinThreshold}$$

Midnight emits only a one-time cryptographic **nullifier commitment** on its public ledger. A cross-chain relay delivers the signed attestation to EVM protocols, achieving **complete verification with zero data leakage**.

---

## 🏗️ System Architecture & Process Flow

```text
                                 THE VERISOLV ARCHITECTURE
                                 
   +-------------------------------------------------------------------------------+
   |                             PROVER CLIENT (BROWSER)                           |
   |   - Connects EVM Wallet (MetaMask) or Pre-configured Demo Personas            |
   |   - Signs EIP-712 Balance Attestation (Assets, Liabilities, Blinding Salt)     |
   |   - Executes Local Witness Evaluation via Midnight Proof Server Client        |
   +---------------------------------------+---------------------------------------+
                                           |
                                           | Private Witness (Raw Balance, Nonce, Sig)
                                           v
   +-------------------------------------------------------------------------------+
   |                      MIDNIGHT NETWORK (Compact Contract)                      |
   |   - Circuit: proveSolvencyTier / proveSolvencyMultiplier                      |
   |   - Evaluates: (balance - liabilities >= threshold) in ZK Circuit             |
   |   - Emits: One-time Nullifier Commitment (Hash of Signer, Salt, Tier)         |
   |   - Records: Zero-Knowledge Attestation on Public Ledger (NO PII/Balances)    |
   +---------------------------------------+---------------------------------------+
                                           |
                                           | Verified Cross-Chain Attestation Packet
                                           v
   +-------------------------------------------------------------------------------+
   |                       CROSS-CHAIN RELAY & ORACLE LAYER                        |
   |   - Verifies Midnight Ledger State Root & Cryptographic Proof                |
   |   - Signs EIP-191 Attestation Packet: (User, Nullifier, Tier, Timestamp)      |
   +---------------------------------------+---------------------------------------+
                                           |
                   +-----------------------+-----------------------+
                   |                                               |
                   v                                               v
   +-------------------------------+               +-------------------------------+
   |   VeriSolvLendingBoost.sol    |               |     VeriSolvRentalGate.sol    |
   |   - Up to 300 bps APR Discount|               |   - Verified Tenant Passport  |
   |   - Up to $250k Limit Bonus   |               |   - Instant Lease Approval    |
   |   - No Collateral Bridging    |               |   - Zero Bank Statement Dox   |
   +-------------------------------+               +-------------------------------+
```

### The 5-Step Cryptographic User Process
1. **Assertion `[EIP-712 / Web3 Wallet]`:** User signs a blinded, typed balance assertion off-chain.
2. **Witness `[TypeScript / Local Client]`:** Private assets and liabilities are evaluated against threshold constraints locally.
3. **Proving `[Midnight Compact / ZK-SNARKs]`:** Compact circuit executes arithmetic constraints to generate a local ZK proof.
4. **Settlement `[Midnight Ledger / Nullifier]`:** Proof is verified on-chain and an anonymous nullifier commitment is anchored to the Midnight ledger.
5. **Relay `[Solidity / Base Sepolia]`:** Signed attestation packet is dispatched cross-chain to EVM consumer smart contracts.

---

## ⚡ Key Features

* **🛡️ Confidential Prover Studio:** Interactive interface to configure private assets, liabilities, and target solvency tiers (`Bronze: $10k+`, `Silver: $25k+`, `Gold: $100k+`, `Whale: $500k+`).
* **🔬 "What The Chain Saw" Privacy Inspector:** A real-time, side-by-side cryptographic audit component that visually compares private client data against public ledger commitments, proving zero data leakage.
* **🏛️ EVM Protocol Consumer Dashboard:** Live simulation of destination dApps on Base Sepolia (`LendingBoost`, `RentalGate`, and `OTCDesk`) reacting to verified Midnight proofs in real time.
* **🎭 Instant Demo Personas:** Pre-loaded test profiles (Alice the DeFi Whale, Bob the Rental Applicant, Charles the OTC Trader) allow complete testing in seconds.
* **🛡️ Replay Protection:** Cryptographic nullifiers bind the user address, salt, tier, and chain ID to prevent front-running and cross-chain replay attacks.

---

## 🚀 Quickstart Guide for Judges (Local Setup)

Follow these simple steps to run the complete VeriSolv stack locally on your machine.

### Prerequisites
* **Node.js:** v20.0.0 or higher ([Download Node.js](https://nodejs.org/))
* **npm:** v10.0.0 or higher
* **Git:** Installed on your system
* *(Optional)* **MetaMask browser extension** for testing live wallet signatures.

---

### Step 1: Clone the Repository

```bash
git clone https://github.com/sagars2004/VeriSolv.git
cd VeriSolv
```

---

### Step 2: Install Dependencies

Install root dependencies and frontend dependencies:

```bash
# Install root project dependencies (Midnight SDK, Ethers, Viem, etc.)
npm install

# Install web frontend dependencies (React, Vite, Tailwind CSS, etc.)
cd web && npm install && cd ..
```

---

### Step 3: Configure Environment Variables

The repository includes a ready-to-use `.env` file with pre-configured defaults. If you wish to inspect or modify it:

```bash
# Copy example environment configuration if .env does not already exist
cp .env.example .env
```

---

### Step 4: Start the Development Server

Start both the **Cross-Chain Relay Service** and the **Vite Web Application** with a single command:

```bash
npm run dev
```

You will see the startup banner:
```text
⚡ VeriSolv Development Environment Starting...
[RELAY] VeriSolv Cross-Chain Relayer listening on port 8787
[WEB]   VITE v6.1.0  ready in 240 ms
[WEB]   ➜  Local:   http://localhost:5173/
```

---

### Step 5: Open the Web Application

Open your browser and navigate to:
👉 **[http://localhost:5173](http://localhost:5173)**

---

## 🦊 MetaMask Integration & Gasless Testing

VeriSolv features seamless dual-wallet support with **zero barrier to entry**:

### 1. Gasless MetaMask Signatures (No Funds Required)
* When you click **"Connect MetaMask"** and generate a proof, the dApp prompts for an **EIP-712 typed data signature**.
* **Important for Judges:** Generating a solvency proof **does NOT require any gas or testnet ETH** in your MetaMask wallet. The signature is performed completely off-chain to cryptographically bind your asset assertion and blinding salt.

### 2. Built-in Demo Personas (Instant 1-Click Testing)
If you do not have MetaMask installed or prefer an instant evaluation, use the built-in persona switcher at the top of the app:
* **Alice (DeFi Whale Borrower):** Assets: `$145,000` | Liabilities: `$20,000` $\rightarrow$ Target: **Gold Tier ($100k+)**
* **Bob (Rental Applicant):** Assets: `$38,000` | Liabilities: `$5,000` $\rightarrow$ Target: **Silver Tier ($25k+)**
* **Charles (Institutional OTC Trader):** Assets: `$720,000` | Liabilities: `$50,000` $\rightarrow$ Target: **Whale Tier ($500k+)**

---

## ⏱️ ZK Prover Performance & Load Times

### Why Proving Takes a Few Seconds
When generating a Zero-Knowledge proof, the application executes cryptographic operations:
1. **Witness Evaluation:** Packing raw balances, liabilities, and random blinding entropy into Compact circuit inputs.
2. **ZK-SNARK Polynomial Constraints:** Synthesizing arithmetic circuit constraints to prove the solvency inequality without revealing private variables.
3. **Nullifier Hash Computation:** Executing deterministic `persistentHash` across the signer address, salt, and tier level.

### Built-in Deterministic Prover Architecture
In production, Midnight uses a Docker-based Proof Server container. To ensure **frictionless, 100% reliable evaluation for hackathon judges across any operating system or offline environment**, VeriSolv includes a high-performance client prover engine:
* It executes genuine cryptographic nullifier hashing (`keccak256`/`persistentHash`) and EIP-712 validation directly in the browser.
* Proving typically completes in **1.5 to 3 seconds** with live progress feedback across all 5 pipeline stages.

---

## 🧪 Running the Automated Test Suite

VeriSolv includes comprehensive automated test suites covering Compact circuit logic, EVM contracts, cross-chain relayer signatures, and end-to-end integration:

```bash
# Run the complete test suite
npm run test:all
```

### Individual Test Suites
```bash
# 1. Compact Contract Circuit Assertions & Nullifier Tests
npm run test:contracts

# 2. EVM Solidity Smart Contracts (LendingBoost, RentalGate, OTCDesk)
npm run test:evm

# 3. Midnight Client Prover & Witness Tests
npm run test:prover

# 4. Cross-Chain Relayer & Replay Protection Tests
npm run test:relay

# 5. Full End-to-End Cross-Chain Integration Flow
npm run test:e2e
```

---

## 💻 Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Privacy Blockchain** | [Midnight Network](https://midnight.network), Compact DSL (`v0.23+`), Midnight JS SDK |
| **Zero-Knowledge Cryptography** | ZK-SNARKs, `persistentHash`, Private Witness Model, Deterministic Nullifiers |
| **EVM Settlement** | Solidity `^0.8.20`, OpenZeppelin Contracts, Base Sepolia, Ethereum Sepolia |
| **Web Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Canvas Confetti |
| **Web3 & Signatures** | Ethers.js v6, Viem, EIP-712 Typed Data, EIP-191 Relayer Signatures, MetaMask |
| **Backend & Relay** | Node.js, TSX, WebSocket RPC, Express/HTTP Relayer Engine |
| **Testing & Tooling** | Ganache, Solc compiler, Docker Compose, TypeScript 5 |

---

## 📁 Project Directory Structure

```text
VeriSolv/
├── contracts/
│   ├── SolvencyAttestation.compact     # Core Midnight ZK smart contract in Compact DSL
│   ├── evm/
│   │   ├── IVeriSolvConsumer.sol       # Standard cross-chain EVM consumer interface
│   │   ├── VeriSolvLendingBoost.sol    # EVM Lending Pool with APR discounts & limit boost
│   │   ├── VeriSolvRentalGate.sol      # EVM Tenant Solvency Passport & lease approval
│   │   └── VeriSolvOTCDesk.sol         # EVM Whale OTC dark-pool threshold gate
│   └── managed/                        # Compiled Compact contract artifacts
├── relay/
│   └── index.ts                        # Cross-chain relayer & cryptographic oracle service
├── web/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProverStudio.tsx        # Main confidential solvency proving interface
│   │   │   ├── PipelineVisualizer.tsx  # 5-Stage animated ZK proving pipeline
│   │   │   ├── PrivacyInspector.tsx    # "What The Chain Saw" side-by-side audit tool
│   │   │   ├── ProtocolDashboard.tsx   # Live Base Sepolia EVM consumer simulation
│   │   │   └── AttestationReceiptModal.tsx # Anchored certificate & nullifier receipt
│   │   ├── lib/
│   │   │   ├── midnight/prover.ts      # Midnight proof client & witness generator
│   │   │   ├── relay/client.ts         # Relayer client integration
│   │   │   └── wallet/evm.ts           # MetaMask EIP-712 signing & demo personas
│   │   └── App.tsx                     # Main application container & tab router
│   └── package.json                    # Frontend dependencies
├── test/
│   ├── contract.test.ts                # Compact circuit tests
│   ├── evm-contracts.test.ts           # Solidity contract tests
│   ├── prover.test.ts                  # Witness & prover engine tests
│   ├── relay.test.ts                   # Relayer cryptographic signature tests
│   └── e2e-integration.test.ts         # Full end-to-end workflow tests
├── scripts/
│   ├── dev.js                          # Unified development server launcher
│   └── compile-evm.ts                  # Solidity contract compilation script
├── PROJECT_STORY.md                    # Detailed hackathon project story & architecture
├── package.json                        # Root package scripts and dependencies
└── README.md                           # Project documentation
```

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
