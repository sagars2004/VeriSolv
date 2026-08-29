const R = (typeof window !== 'undefined' && (window as any).React) ? (window as any).React : {};

export const useState = R.useState;
export const useEffect = R.useEffect;
export const useMemo = R.useMemo;
export const useCallback = R.useCallback;
export const useRef = R.useRef;
export const createContext = R.createContext;
export const useContext = R.useContext;
export const StrictMode = R.StrictMode || (({ children }: any) => children);
export const Fragment = R.Fragment;
export const createElement = R.createElement;

export const jsx = (type: any, props: any, key: any) => {
  if (!props) return R.createElement(type, { key });
  const { children, ...rest } = props;
  if (children === undefined) return R.createElement(type, { ...rest, key });
  return Array.isArray(children)
    ? R.createElement(type, { ...rest, key }, ...children)
    : R.createElement(type, { ...rest, key }, children);
};
export const jsxs = jsx;
export const jsxDEV = jsx;

export default R;
