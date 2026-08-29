import { ethers, Signer } from '../ethers.ts';

export interface ConnectedEVMWallet {
  address: string;
  balanceEth: string;
  chainId: number;
  isSimulated: boolean;
  signer: Signer;
}

export const DEMO_PROVER_WALLETS = [
  {
    name: 'Alice (DeFi Whale Borrower)',
    address: '0x71C8364f3b39c2e0B57e7939f34FA8B4D3d1689E',
    balanceEth: '45.5 ETH',
    assetsUsd: 145_000,
    liabilitiesUsd: 20_000,
    netSolvencyUsd: 125_000,
    recommendedTier: 3 as const, // Gold ($100k+)
  },
  {
    name: 'Bob (Rental Applicant)',
    address: '0x2B5AD5c4795c026514f8317c7a215E218DcCD6cF',
    balanceEth: '12.0 ETH',
    assetsUsd: 38_000,
    liabilitiesUsd: 5_000,
    netSolvencyUsd: 33_000,
    recommendedTier: 2 as const, // Silver ($25k+)
  },
  {
    name: 'Charles (Institutional OTC Trader)',
    address: '0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45',
    balanceEth: '220.0 ETH',
    assetsUsd: 720_000,
    liabilitiesUsd: 50_000,
    netSolvencyUsd: 670_000,
    recommendedTier: 4 as const, // Whale ($500k+)
  },
];

/**
 * Connect to MetaMask or injected Web3 provider
 */
export async function connectMetaMask(): Promise<ConnectedEVMWallet> {
  if (typeof window !== 'undefined' && (window as any).ethereum) {
    try {
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      await provider.send('eth_requestAccounts', []);
      const signer = await provider.getSigner();
      const address = ethers.getAddress(await signer.getAddress());
      const balance = await provider.getBalance(address);
      const network = await provider.getNetwork();

      return {
        address,
        balanceEth: ethers.formatEther(balance),
        chainId: Number(network.chainId),
        isSimulated: false,
        signer,
      };
    } catch (err) {
      console.warn('MetaMask connection failed, falling back to demo wallet:', err);
    }
  }

  // Fallback to Demo Prover Wallet
  return getDemoWallet(0);
}

/**
 * Get one of the predefined demo accounts with realistic asset balances
 */
export function getDemoWallet(index: number = 0): ConnectedEVMWallet {
  const profile = DEMO_PROVER_WALLETS[index] || DEMO_PROVER_WALLETS[0];
  let ephemeralWallet: any;
  try {
    if (ethers && ethers.Wallet && typeof ethers.Wallet.createRandom === 'function') {
      ephemeralWallet = ethers.Wallet.createRandom();
    } else {
      throw new Error('Wallet not initialized');
    }
  } catch {
    ephemeralWallet = {
      address: profile.address,
      getAddress: async () => profile.address,
      signMessage: async () => '0x' + '11'.repeat(65),
      signTypedData: async () => '0x' + '22'.repeat(65),
    };
  }

  return {
    address: profile.address,
    balanceEth: profile.balanceEth,
    chainId: 84532, // Base Sepolia
    isSimulated: true,
    signer: ephemeralWallet,
  };
}
