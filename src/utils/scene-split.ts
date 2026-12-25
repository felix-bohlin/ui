export type SplitView = "both" | "dark" | "light"

const EDGE = 0.06

export const splitOf = (view: SplitView, last = 0.5) =>
  view === "light" ? 1 : view === "dark" ? 0 : last

export const viewOf = (split: number): SplitView =>
  split >= 1 - EDGE ? "light" : split <= EDGE ? "dark" : "both"
