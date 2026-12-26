import type * as Base from "./types"
import type { ComponentProps, JSX } from "@solidjs/web"
import type { Component } from "solid-js"
import type { LinkProps } from "../solid"

export type MenuItem<Link extends Component<any> = Component<any>> = (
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

export type Props<Link extends Component<any> = Component<any>> = Omit<
  Base.Props,
  "items"
> &
  Base.Slots<JSX.Element> & {
    items?: MenuItem<Link>[] | undefined
  } & Omit<ComponentProps<"menu">, "id" | "popover">
