declare module "liquid-gl" {
  type LiquidOptions = Record<string, unknown>;
  interface LiquidGL {
    (options?: LiquidOptions): unknown;
    registerDynamic(elements: string | Element[]): void;
    syncWith(config?: Record<string, unknown>): unknown;
  }
  const liquidGL: LiquidGL;
  export default liquidGL;
}
