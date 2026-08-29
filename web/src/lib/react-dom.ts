const RD = (typeof window !== 'undefined' && (window as any).ReactDOM) ? (window as any).ReactDOM : {};

export const createRoot = RD.createRoot || ((container: any) => ({
  render: (element: any) => {
    if (RD.render) RD.render(element, container);
  },
}));

export default RD;
