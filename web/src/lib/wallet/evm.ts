import { ethers, type Signer } from 'ethers';


export const BASE_SEPOLIA_CHAIN_ID = 84532;
export const BASE_SEPOLIA_HEX = '0x14a34';

export const BASE_SEPOLIA_CONFIG = {
  chainId: BASE_SEPOLIA_HEX,
  chainName: 'Base Sepolia Testnet',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: ['https://sepolia.base.org'],
  blockExplorerUrls: ['https://sepolia.basescan.org'],
};

export interface ConnectedEVMWallet {
  address: string;
  balanceEth: string;
  chainId: number;
  isSimulated: boolean;
  signer: Signer;
  walletName?: string;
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
 * Specifically resolves the real MetaMask provider, bypassing Phantom or other injected wallets
 */
export function getMetaMaskProvider(): any {
  if (typeof window === 'undefined') return null;
  const anyWin = window as any;

  // 1. If multiple providers are injected into window.ethereum.providers
  if (anyWin.ethereum?.providers && Array.isArray(anyWin.ethereum.providers)) {
    const mm = anyWin.ethereum.providers.find((p: any) => p.isMetaMask && !p.isPhantom);
    if (mm) return mm;
  }

  // 2. Direct window.ethereum if it is pure MetaMask
  if (anyWin.ethereum?.isMetaMask && !anyWin.ethereum?.isPhantom) {
    return anyWin.ethereum;
  }

  // 3. Check if window.ethereum has isPhantom but providers array exists
  if (anyWin.ethereum?.isPhantom && anyWin.ethereum?.providers) {
    const mm = anyWin.ethereum.providers.find((p: any) => p.isMetaMask && !p.isPhantom);
    if (mm) return mm;
  }

  // 4. Fallback to window.ethereum
  return anyWin.ethereum || null;
}

export function isMetaMaskInstalled(): boolean {
  return Boolean(getMetaMaskProvider());
}

/**
 * Automatically prompt MetaMask to switch to or add Base Sepolia Testnet
 */
export async function switchToBaseSepolia(): Promise<void> {
  const provider = getMetaMaskProvider();
  if (!provider) return;

  try {
    await provider.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: BASE_SEPOLIA_HEX }],
    });
  } catch (switchError: any) {
    // Error code 4902 indicates the chain has not been added to MetaMask
    if (switchError.code === 4902) {
      try {
        await provider.request({
          method: 'wallet_addEthereumChain',
          params: [BASE_SEPOLIA_CONFIG],
        });
      } catch (addError) {
        console.error('Failed to add Base Sepolia network to MetaMask:', addError);
      }
    } else {
      console.warn('Network switch rejected or cancelled:', switchError);
    }
  }
}

let cachedBrowserProvider: ethers.BrowserProvider | null = null;
let lastKnownEthereumProvider: any = null;

export function getOrCreateBrowserProvider(ethereum: any): ethers.BrowserProvider {
  if (cachedBrowserProvider && lastKnownEthereumProvider === ethereum) {
    return cachedBrowserProvider;
  }
  lastKnownEthereumProvider = ethereum;
  cachedBrowserProvider = new ethers.BrowserProvider(ethereum);
  return cachedBrowserProvider;
}

/**
 * Connect to real MetaMask wallet with automatic Base Sepolia detection.
 * Pass forcePrompt = true to explicitly force the MetaMask account chooser popup.
 */
export async function connectMetaMask(forcePrompt: boolean = false): Promise<ConnectedEVMWallet> {
  const ethereum = getMetaMaskProvider();

  if (ethereum) {
    try {
      // If forced prompt requested, trigger wallet_requestPermissions to bring up the popup
      if (forcePrompt) {
        try {
          await ethereum.request({
            method: 'wallet_requestPermissions',
            params: [{ eth_accounts: {} }],
          });
        } catch (permErr: any) {
          if (permErr.code === 4001) {
            throw new Error('MetaMask connection request was cancelled.');
          }
        }
      }

      // Request accounts from MetaMask specifically
      const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts selected in MetaMask');
      }

      // Try switching to Base Sepolia
      await switchToBaseSepolia();

      const provider = getOrCreateBrowserProvider(ethereum);
      const signer = await provider.getSigner();
      const rawAddress = await signer.getAddress();
      const address = ethers.getAddress(rawAddress);
      
      let balanceEth = '0.00 ETH';
      try {
        const balance = await provider.getBalance(address);
        balanceEth = `${parseFloat(ethers.formatEther(balance)).toFixed(4)} ETH`;
      } catch {}

      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);

      return {
        address,
        balanceEth,
        chainId,
        isSimulated: false,
        signer,
        walletName: 'MetaMask',
      };
    } catch (err: any) {
      console.error('MetaMask connection error:', err);
      throw err;
    }
  }

  throw new Error('MetaMask is not installed. Please make sure MetaMask is active and not overridden by Phantom.');
}

let activeAccountListener: ((accounts: string[]) => void) | null = null;
let activeChainListener: ((chainIdHex: string) => void) | null = null;
let lastKnownAccount: string = '';
let lastKnownChainId: number = 0;

/**
 * Subscribe to MetaMask account or chain changes without listener leaks
 */
export function listenToMetaMaskEvents(
  onAccountChange: (account: string) => void,
  onChainChange: (chainId: number) => void
) {
  const ethereum = getMetaMaskProvider();
  if (!ethereum) return () => {};

  try {
    if (typeof ethereum.setMaxListeners === 'function') {
      ethereum.setMaxListeners(100);
    }
  } catch {}

  // Clean up any stale listeners on previous provider before attaching
  if (activeAccountListener) {
    try {
      ethereum.removeListener?.('accountsChanged', activeAccountListener);
      ethereum.off?.('accountsChanged', activeAccountListener);
    } catch {}
  }
  if (activeChainListener) {
    try {
      ethereum.removeListener?.('chainChanged', activeChainListener);
      ethereum.off?.('chainChanged', activeChainListener);
    } catch {}
  }

  activeAccountListener = (accounts: string[]) => {
    if (accounts && accounts.length > 0) {
      try {
        const checksummed = ethers.getAddress(accounts[0]);
        if (checksummed !== lastKnownAccount) {
          lastKnownAccount = checksummed;
          onAccountChange(checksummed);
        }
      } catch {}
    }
  };

  activeChainListener = (chainIdHex: string) => {
    try {
      const chainIdNum = parseInt(chainIdHex, 16);
      if (chainIdNum !== lastKnownChainId) {
        lastKnownChainId = chainIdNum;
        onChainChange(chainIdNum);
      }
    } catch {}
  };

  ethereum.on?.('accountsChanged', activeAccountListener);
  ethereum.on?.('chainChanged', activeChainListener);

  return () => {
    try {
      if (activeAccountListener) {
        ethereum.removeListener?.('accountsChanged', activeAccountListener);
        ethereum.off?.('accountsChanged', activeAccountListener);
        activeAccountListener = null;
      }
      if (activeChainListener) {
        ethereum.removeListener?.('chainChanged', activeChainListener);
        ethereum.off?.('chainChanged', activeChainListener);
        activeChainListener = null;
      }
    } catch {}
  };
}

const DEMO_PRIVATE_KEYS = [
  '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
  '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d',
  '0x5de4111afa1a4b94908f83103eb294414ac2b7127ecb030c37d10e5004738f41',
];

/**
 * Get one of the predefined demo accounts with realistic asset balances
 */
export function getDemoWallet(index: number = 0): ConnectedEVMWallet {
  const profile = DEMO_PROVER_WALLETS[index] || DEMO_PROVER_WALLETS[0];
  const privateKey = DEMO_PRIVATE_KEYS[index] || DEMO_PRIVATE_KEYS[0];
  let ephemeralWallet: any;
  try {
    if (ethers && ethers.Wallet) {
      ephemeralWallet = new ethers.Wallet(privateKey);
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
    chainId: BASE_SEPOLIA_CHAIN_ID,
    isSimulated: true,
    signer: ephemeralWallet,
    walletName: profile.name.split(' ')[0],
  };
}

