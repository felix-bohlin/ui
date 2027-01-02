import { GROUPS } from "./theme-builder-controls"

const SHORT_LABELS: Record<string, string> = {
  borders: "Borders",
  controls: "Controls",
  density: "Spacing",
  depth: "Depth",
  neutrals: "Grays",
  status: "Status",
  typography: "Type",
}

export const ROOMS = [
  { id: "start", label: "Start", short: "Start" },
  ...GROUPS.map(({ id, label }) => ({
    id,
    label,
    short: SHORT_LABELS[id] ?? label,
  })),
  { id: "tokens", label: "All tokens", short: "Tokens" },
]
