export type TokenLayout = "flat" | "grouped"

export declare function regroup(
  document: object,
  layout: TokenLayout,
  options?: { tokens?: object },
): Record<string, unknown>
