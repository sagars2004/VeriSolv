// Zero-overhead high performance ethers binding from browser global with fallback
const globalEthers = (typeof window !== 'undefined' && (window as any).ethers) 
  ? (window as any).ethers 
  : null;

export const ethers = globalEthers || (typeof window !== 'undefined' ? (window as any).ethers : {});
export type Signer = any;
