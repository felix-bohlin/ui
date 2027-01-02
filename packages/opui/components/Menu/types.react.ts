import type * as Base from "./types"
import type { ComponentProps, ComponentType, ReactNode } from "react"
import type { LinkProps } from "../react"

export type MenuItem<Link extends ComponentType<any> = ComponentType<any>> = (
  | (Base.MenuItem<Link> & { href?: undefined } & Omit<
        ComponentProps<"button">,
        "children" | keyof Base.MenuItem
      >)
  | (Base.MenuItem<Link> & { href: string } & Omit<
        ComponentProps<"a">,
        "children" | keyof Base.MenuItem
      >)
) &
  LinkProps<Link>

export type Props<Link extends ComponentType<any> = ComponentType<any>> = Omit<
  Base.Props,
  "items"
> &
  Base.Slots<ReactNode> & {
    items?: MenuItem<Link>[] | undefined
  } & Omit<ComponentProps<"menu">, "id" | "popover">
