export type Props = {
  align?: "start" | "center" | undefined
  aspectRatio?: number | string | undefined
  buttons?: "inside" | "none" | "outside" | undefined
  itemsPerView?: number | undefined
  nextLabel?: string | undefined
  orientation?: "horizontal" | "vertical" | undefined
  peek?: boolean | undefined
  persistentButtons?: boolean | undefined
  previousLabel?: string | undefined
  stretch?: boolean | undefined
} & ({ "aria-label": string } | { "aria-labelledby": string }) &
  (
    | {
        markerLabel?: string | undefined
        markers: boolean
      }
    | {
        markerLabel?: undefined
        markers?: undefined
      }
  )
