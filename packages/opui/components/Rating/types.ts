export type Props = {
  clearLabel?: string | undefined
  disabled?: boolean | undefined
  error?: boolean | undefined
  label: string
  max?: number | string | undefined
  name?: string | undefined
  required?: boolean | undefined
  size?: "small" | "medium" | "large" | undefined
  starLabel?:
    | {
        few?: string | undefined
        many?: string | undefined
        one?: string | undefined
        other: string
        two?: string | undefined
        zero?: string | undefined
      }
    | undefined
  value?: number | string | undefined
}
