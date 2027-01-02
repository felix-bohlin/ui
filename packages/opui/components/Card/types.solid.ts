import type * as Base from "./types"
import type { ComponentProps } from "@solidjs/web"

export type Props = Base.Props &
  (
    | ({ as: "article" } & ComponentProps<"article">)
    | ({ as?: "div" | undefined } & ComponentProps<"div">)
    | ({ as: "section" } & ComponentProps<"section">)
  )

export type CardActionsProps = Base.CardActionsProps & ComponentProps<"div">

export type CardContentProps = Base.CardContentProps & ComponentProps<"div">

export type CardHeaderProps = Base.CardHeaderProps &
  (
    | ({ as: "div" } & ComponentProps<"div">)
    | ({ as: "header" } & ComponentProps<"header">)
    | ({ as?: "hgroup" | undefined } & ComponentProps<"hgroup">)
  )
