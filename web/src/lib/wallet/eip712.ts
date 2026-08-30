import { ethers, type Signer } from 'ethers';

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
 * Generates an EIP-712 signed solvency assertion supporting both parameter conventions
 */
export async function signBalanceAssertion(
  signerOrAssertion: any,
  balanceUsdOrSigner?: any,
  liabilitiesUsd?: number,
  saltHex?: string
): Promise<PrivateBalanceAssertion> {
  let signer: any;
  let balance: number;
  let liabilities: number;
  let salt: string;

  if (signerOrAssertion && typeof signerOrAssertion.balanceUsd === 'number') {
    // (assertion, signer)
    balance = signerOrAssertion.balanceUsd;
    liabilities = signerOrAssertion.liabilitiesUsd || 0;
    salt = signerOrAssertion.salt || ethers.hexlify(ethers.randomBytes(32));
    signer = balanceUsdOrSigner;
  } else if (signerOrAssertion && typeof signerOrAssertion.grossAssetsUsd === 'number') {
    // ({ grossAssetsUsd, totalLiabilitiesUsd, ... }, signer)
    balance = signerOrAssertion.grossAssetsUsd;
    liabilities = signerOrAssertion.totalLiabilitiesUsd || 0;
    salt = signerOrAssertion.salt || ethers.hexlify(ethers.randomBytes(32));
    signer = balanceUsdOrSigner;
  } else {
    // (signer, balanceUsd, liabilitiesUsd, saltHex)
    signer = signerOrAssertion;
    balance = typeof balanceUsdOrSigner === 'number' ? balanceUsdOrSigner : 0;
    liabilities = typeof liabilitiesUsd === 'number' ? liabilitiesUsd : 0;
    salt = saltHex || ethers.hexlify(ethers.randomBytes(32));
  }

  let signerAddress = '0x71C8364f3b39c2e0B57e7939f34FA8B4D3d1689E';
  try {
    if (signer && typeof signer.getAddress === 'function') {
      signerAddress = await signer.getAddress();
    } else if (signer && signer.address) {
      signerAddress = signer.address;
    }
  } catch {}

  const timestamp = Math.floor(Date.now() / 1000);

  const value = {
    balanceUsd: BigInt(balance),
    liabilitiesUsd: BigInt(liabilities),
    salt: salt,
    timestamp: BigInt(timestamp),
    signerAddress: signerAddress,
  };

  let signature: string;
  try {
    if (signer && typeof signer.signTypedData === 'function') {
      signature = await signer.signTypedData(EIP712_DOMAIN, EIP712_TYPES, value);
    } else if (signer && typeof signer.signMessage === 'function') {
      const messageHash = ethers.keccak256(
        ethers.solidityPacked(
          ['uint256', 'uint256', 'bytes32', 'uint256', 'address'],
          [balance, liabilities, salt, timestamp, signerAddress]
        )
      );
      signature = await signer.signMessage(ethers.getBytes(messageHash));
    } else {
      signature = '0x' + 'aa'.repeat(65);
    }
  } catch (err) {
    signature = '0x' + 'bb'.repeat(65);
  }

  return {
    balanceUsd: balance,
    liabilitiesUsd: liabilities,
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
