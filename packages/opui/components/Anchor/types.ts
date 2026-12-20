export type Props = {
  as?: "div" | "span" | undefined
  positionArea?: string | undefined
}

export type AnchorContentProps = {
  as?: "div" | "span" | undefined
} & (
  | {
      popover?: undefined
    }
  | {
      id: string
      popover: "hint"
    }
)
