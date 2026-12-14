export type Props = {
  positionArea?: string
}

export type AnchorContentProps =
  | {
      popover?: never
    }
  | {
      id: string
      popover: "hint"
    }
