export type TrayState = "closed" | "full" | "half"

export type TraySizes = Record<TrayState, number>

const FLICK = 0.5

export const snapTray = (
  size: number,
  velocity: number,
  sizes: TraySizes,
): TrayState => {
  const states: TrayState[] = ["closed", "half", "full"]
  const nearest = states.toSorted(
    (a, b) => Math.abs(sizes[a] - size) - Math.abs(sizes[b] - size),
  )[0]
  if (Math.abs(velocity) < FLICK) return nearest
  return velocity > 0
    ? (states.find((state) => sizes[state] > size) ?? "full")
    : (states.findLast((state) => sizes[state] < size) ?? "closed")
}
