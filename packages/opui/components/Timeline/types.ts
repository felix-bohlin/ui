export type TimelineItemProps = {
  color?: "critical" | "info" | "neutral" | "success" | "warning" | undefined
  current?: boolean | "date" | "step" | "time" | undefined
  datetime?: string | undefined
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined
  label?: string | undefined
  time?: string | undefined
}

export type TimelineItemData = TimelineItemProps & {
  description?: string | undefined
}

export type Props = {
  items?: TimelineItemData[] | undefined
  size?: "small" | "medium" | undefined
  tracked?: boolean | undefined
}

export type TimelineItemSlots<S> = {
  label?: string | S | undefined
  marker?: S | undefined
}
