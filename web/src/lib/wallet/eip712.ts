import { ethers, Signer } from '../ethers.ts';
import { PrivateBalanceAssertion } from '../../types/index.ts';

export const EIP712_DOMAIN = {
  name: 'VeriSolv Solvency Engine',
  version: '1.0.0',
  chainId: 84532, // Base Sepolia
  verifyingContract: '0x71C8364f3b39c2e0B57e7939f34FA8B4D3d1689E',
};

export const EIP712_TYPES = {
  SolvencyAssertion: [
    { name: 'balanceUsd', type: 'uint256' },
    { name: 'liabilitiesUsd', type: 'uint256' },
    { name: 'salt', type: 'bytes32' },
    { name: 'timestamp', type: 'uint256' },
    { name: 'signerAddress', type: 'address' },
  ],
};

/**
 * Generates an EIP-712 signed solvency assertion using either an injected browser provider (MetaMask) or fallback signer
 */
export async function signBalanceAssertion(
  signer: Signer,
  balanceUsd: number,
  liabilitiesUsd: number,
  saltHex?: string
): Promise<PrivateBalanceAssertion> {
  const signerAddress = await signer.getAddress();
  const salt = saltHex || ethers.hexlify(ethers.randomBytes(32));
  const timestamp = Math.floor(Date.now() / 1000);

  const value = {
    balanceUsd: BigInt(balanceUsd),
    liabilitiesUsd: BigInt(liabilitiesUsd),
    salt: salt,
    timestamp: BigInt(timestamp),
    signerAddress: signerAddress,
  };

  let signature: string;
  try {
    signature = await signer.signTypedData(EIP712_DOMAIN, EIP712_TYPES, value);
  } catch (err) {
    // If signTypedData is not supported by wallet, fallback to personal_sign of packed message
    console.warn('signTypedData fallback to signMessage:', err);
    const messageHash = ethers.keccak256(
      ethers.solidityPacked(
        ['uint256', 'uint256', 'bytes32', 'uint256', 'address'],
        [balanceUsd, liabilitiesUsd, salt, timestamp, signerAddress]
      )
    );
    signature = await signer.signMessage(ethers.getBytes(messageHash));
  }

  return {
    balanceUsd,
    liabilitiesUsd,
    salt,
    signerAddress,
    timestamp,
    signature,
  };
}

/**
 * Validates whether an assertion has a cryptographically sound signature
 */
export function verifyBalanceAssertion(assertion: PrivateBalanceAssertion): boolean {
  try {
    const value = {
      balanceUsd: BigInt(assertion.balanceUsd),
      liabilitiesUsd: BigInt(assertion.liabilitiesUsd),
      salt: assertion.salt,
      timestamp: BigInt(assertion.timestamp),
      signerAddress: assertion.signerAddress,
    };

    const recovered = ethers.verifyTypedData(EIP712_DOMAIN, EIP712_TYPES, value, assertion.signature);
    return recovered.toLowerCase() === assertion.signerAddress.toLowerCase();
  } catch (err) {
    return false;
  }
}
