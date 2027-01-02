export type Props = {
  color?:
    | "accent"
    | "critical"
    | "info"
    | "neutral"
    | "success"
    | "warning"
    | undefined
  corner?: "start-start" | "start-end" | "end-start" | "end-end" | undefined
  invisible?: boolean | undefined
} & (
  | {
      dot?: false | undefined
      hideLabel?: false | undefined
      label?: string | undefined
    }
  | {
      dot: true
      hideLabel?: boolean | undefined
      label: string
    }
  | {
      dot?: false | undefined
      hideLabel: true
      label: string
    }
)

export type Slots<S> = {
  indicator?: S | undefined
}
