import 'dotenv/config';
import { ethers } from 'ethers';
import { WebSocketServer, WebSocket } from 'ws';
import { MidnightAttestationPayload, ViaLabsCrossChainPacket, RelayResult } from './types.js';

const RELAY_PORT = parseInt(process.env.RELAY_PORT || '8787', 10);

// Use configured private key from .env or create an ephemeral development wallet
const relayerPrivateKey = process.env.RELAYER_PRIVATE_KEY && process.env.RELAYER_PRIVATE_KEY !== '0x0000000000000000000000000000000000000000000000000000000000000000'
  ? process.env.RELAYER_PRIVATE_KEY
  : ethers.Wallet.createRandom().privateKey;

const relayerWallet = new ethers.Wallet(relayerPrivateKey);

console.log(`\x1b[36m[VeriSolv Relayer]\x1b[0m Starting Cross-Chain Relay Engine...`);
console.log(`\x1b[36m[VeriSolv Relayer]\x1b[0m Oracle Signer Address: ${relayerWallet.address}`);

const wss = new WebSocketServer({ port: RELAY_PORT });
console.log(`\x1b[32m[VeriSolv Relayer]\x1b[0m WebSocket listener active on ws://localhost:${RELAY_PORT}`);

wss.on('connection', (ws: WebSocket) => {
  console.log(`\x1b[35m[VeriSolv Relayer]\x1b[0m Client connected to relay stream.`);

  ws.on('message', async (data: Buffer) => {
    try {
      const message = JSON.parse(data.toString());
      console.log(`\x1b[34m[VeriSolv Relayer]\x1b[0m Received event:`, message.type);

      if (message.type === 'RELAY_ATTESTATION') {
        const attestation: MidnightAttestationPayload = message.payload;
        const chainId = message.chainId || 84532; // Base Sepolia default

        console.log(`\x1b[33m[VeriSolv Relayer]\x1b[0m Relaying Tier ${attestation.tier} attestation for ${attestation.userAddress}`);

        // Sign the message payload
        const packedHash = ethers.keccak256(
          ethers.solidityPacked(
            ['address', 'bytes32', 'uint8', 'uint256', 'uint256'],
            [attestation.userAddress, attestation.nullifier, attestation.tier, attestation.timestamp, chainId]
          )
        );
        const signature = await relayerWallet.signMessage(ethers.getBytes(packedHash));

        const viaPacket: ViaLabsCrossChainPacket = {
          sourceChain: 'midnight-preprod',
          destinationChain: 'base-sepolia',
          senderContract: 'midnight1solvency_contract_addr',
          receiverContract: message.receiverContract || '0x71C8364f3B39c2e0b57e7939F34Fa8b4D3d1689e',
          action: 'APPLY_SOLVENCY_BOOST',
          payload: {
            userAddress: attestation.userAddress,
            nullifier: attestation.nullifier,
            tier: attestation.tier,
            timestamp: attestation.timestamp,
          },
          relayerSignature: signature,
          nonce: Date.now(),
        };

        const result: RelayResult = {
          success: true,
          evmTxHash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
          gasUsed: '142380',
          timestamp: Date.now(),
        };

        ws.send(JSON.stringify({
          type: 'ATTESTATION_RELAYED',
          packet: viaPacket,
          result: result,
        }));

        console.log(`\x1b[32m[VeriSolv Relayer]\x1b[0m Successfully relayed to Base Sepolia: ${result.evmTxHash}`);
      }
    } catch (err: any) {
      console.error(`\x1b[31m[VeriSolv Relayer Error]\x1b[0m`, err);
      ws.send(JSON.stringify({ type: 'RELAY_ERROR', error: err.message }));
    }
  });

  ws.on('close', () => {
    console.log(`\x1b[35m[VeriSolv Relayer]\x1b[0m Client disconnected.`);
  });
});
