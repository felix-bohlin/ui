export type Props = {
  multiple?: boolean | undefined
  name?: string | undefined
  orientation?: "horizontal" | "vertical" | undefined
  overflow?: "scroll" | "shrink" | "wrap" | undefined
  size?: "x-small" | "small" | "medium" | "large" | undefined
}

export type Context = {
  bound?: boolean | undefined
  change?: ((input: HTMLInputElement) => void) | undefined
  defaultValue?: string | string[] | undefined
  groupName: string
  inputType: "checkbox" | "radio"
  value?: string | string[] | undefined
}

export type Selection<Single, Multiple> =
  | ({ multiple?: false | undefined } & Single)
  | ({ multiple: true } & Multiple)
