import type * as Base from "./types"
import type { ComponentProps, ComponentType, ReactNode } from "react"
import type { LinkProps } from "../react"

type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type Props<Link extends ComponentType<any> = ComponentType<any>> =
  (Without<Base.Props<Link>, "label"> &
    Base.Slots<ReactNode> &
    (
      | ({ as?: "a" | Link | undefined } & Omit<
          ComponentProps<"a">,
          "children"
        >)
      | ({ as: "button" } & Omit<ComponentProps<"button">, "children">)
      | ({ as?: "div" | undefined } & Omit<ComponentProps<"div">, "children">)
      | ({ as: "span" } & Omit<ComponentProps<"span">, "children">)
    )) &
    LinkProps<Link>
