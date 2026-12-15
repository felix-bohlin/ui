export type Props = {
  as?: "div" | "span"
  positionArea?: string
}

export type AnchorContentProps = {
  as?: "div" | "span"
} & (
  | {
      popover?: never
    }
  | {
      id: string
      popover: "hint"
    }
)
