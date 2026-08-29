import { ethers as realEthers } from 'ethers';

export const ethers = realEthers;
export type Signer = any;
export namespace ethers {
  export type Signer = any;
  export type Wallet = any;
  export type BrowserProvider = any;
}
