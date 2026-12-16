export type Props = {
  align?: "start" | "center" | "end"
  closeLabel?: string
  duration?: number
  id: string
  limit?: number
  side?: "block-end" | "block-start"
} & ({ "aria-label": string } | { "aria-labelledby": string })
