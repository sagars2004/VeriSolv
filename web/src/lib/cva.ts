export type VariantProps<T extends (...args: any) => any> = T extends (props?: infer P) => any ? P : Record<string, any>;

export interface CVAConfig {
  variants?: Record<string, Record<string, string>>;
  defaultVariants?: Record<string, string>;
}

export function cva(base?: string, config?: CVAConfig) {
  return (props?: Record<string, any>) => {
    const classes = base ? [base] : [];
    if (config?.variants) {
      const merged = { ...config.defaultVariants, ...props };
      for (const [variantKey, variantVal] of Object.entries(merged)) {
        if (typeof variantVal === 'string' && config.variants[variantKey]?.[variantVal]) {
          classes.push(config.variants[variantKey][variantVal]);
        }
      }
    }
    return classes.join(' ');
  };
}
