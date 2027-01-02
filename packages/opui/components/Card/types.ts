export type Props = {
  as?: "article" | "div" | "section" | undefined
  color?: "primary" | undefined
  density?: "dense" | "normal" | "spacious" | undefined
  orientation?: "auto" | "horizontal" | "vertical" | undefined
  variant?:
    | "elevated"
    | "outlined"
    | "plain"
    | "tonal"
    | "transparent"
    | undefined
}

export type CardActionsProps = {
  align?: "start" | "end" | undefined
}

export type CardContentProps = {}

export type CardHeaderProps = {
  as?: "div" | "header" | "hgroup" | undefined
}
