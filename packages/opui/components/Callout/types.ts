export type Props = {
  color?: "accent" | undefined
  severity?: "critical" | "info" | "neutral" | "success" | "warning" | undefined
  variant?: "filled" | "outlined" | "tonal" | undefined
} & (
  | {
      closeButton: boolean
      closeLabel?: string | undefined
    }
  | {
      closeButton?: undefined
      closeLabel?: undefined
    }
)

export type CalloutActionsProps = {}

export type CalloutContentProps = {}

export type CalloutIconProps = {}

export type Context = Pick<Props, "severity">

export type Events = {
  dismiss: Event
}

export type Slots<S> =
  | {
      closeButton: boolean
      closeIcon?: S | undefined
    }
  | {
      closeButton?: undefined
      closeIcon?: undefined
    }
