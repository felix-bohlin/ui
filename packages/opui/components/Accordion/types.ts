export type Props = {
  markerAnimation?: "flip" | "rotate" | "turn" | undefined
  variant?:
    | "elevated"
    | "outlined"
    | "plain"
    | "tonal"
    | "transparent"
    | undefined
}

export type AccordionActionsProps = {
  align?: "start" | "end" | undefined
}

export type AccordionContentProps = {}

export type AccordionSummaryProps = {}

export type AccordionSummarySlots<S> = {
  marker?: S | undefined
}
