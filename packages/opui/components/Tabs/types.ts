export type Props = {
  name?: string
  orientation?: "horizontal" | "vertical"
  overflow?: "scroll" | "wrap"
  stretch?: boolean
  variant?: "filled" | "line" | "outlined" | "tonal"
}

export type TabsItemProps = {
  checked?: boolean
  name?: string
}

export type TabsPanelProps = {}

export type TabsLabelProps = {}

export type Context = {
  bound?: boolean
  change?: (input: HTMLInputElement) => void
  defaultValue?: string
  groupName?: string
  tabId?: string
  value?: string
}
