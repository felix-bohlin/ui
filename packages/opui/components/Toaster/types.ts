export type Props = {
  align?: "start" | "center" | "end" | undefined
  clickThrough?: boolean | undefined
  closeLabel?: string | undefined
  duration?: number | undefined
  id: string
  limit?: number | undefined
  side?: "block-end" | "block-start" | undefined
} & ({ "aria-label": string } | { "aria-labelledby": string })

export type Events = {
  dismiss: Event
}
