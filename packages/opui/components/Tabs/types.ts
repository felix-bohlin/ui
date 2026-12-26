export type Props = {
  name?: string | undefined
  orientation?: "horizontal" | "vertical" | undefined
  overflow?: "scroll" | "wrap" | undefined
  stretch?: boolean | undefined
  variant?: "filled" | "line" | "outlined" | "tonal" | undefined
}

export type TabsItemProps = {
  checked?: boolean | undefined
  name?: string | undefined
}

export type TabsPanelProps = {}

export type TabsLabelProps = {}

export type Context = {
  bound?: boolean | undefined
  change?: ((input: HTMLInputElement) => void) | undefined
  defaultValue?: string | undefined
  groupName?: string | undefined
  tabId?: string | undefined
  value?: string | undefined
}
