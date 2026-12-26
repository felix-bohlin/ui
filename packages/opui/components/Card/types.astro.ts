import type * as Base from "./types"
import type { HTMLAttributes } from "astro/types"

export type Props = Base.Props &
  (
    | ({ as: "article" } & HTMLAttributes<"article">)
    | ({ as?: "div" | undefined } & HTMLAttributes<"div">)
    | ({ as: "section" } & HTMLAttributes<"section">)
  )

export type CardActionsProps = Base.CardActionsProps & HTMLAttributes<"div">

export type CardContentProps = Base.CardContentProps & HTMLAttributes<"div">

export type CardHeaderProps = Base.CardHeaderProps &
  (
    | ({ as: "div" } & HTMLAttributes<"div">)
    | ({ as: "header" } & HTMLAttributes<"header">)
    | ({ as?: "hgroup" | undefined } & HTMLAttributes<"hgroup">)
  )
