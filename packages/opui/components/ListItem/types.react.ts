import type * as Base from "./types"
import type { LinkOrButton } from "../tag"
import type { ComponentProps, ComponentType, ReactNode } from "react"
import type { LinkProps } from "../react"

type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type Props<Link extends ComponentType<any> = ComponentType<any>> =
  (Without<Base.Props<Link>, "description" | "for" | "label"> & {
    htmlFor?: Base.Props["for"] | undefined
  } & Base.Slots<ReactNode> &
    (
      | ({
          as?: undefined
          href?: undefined
        } & ComponentProps<"li">)
      | ({ as?: "a" | Link | undefined; href: string } & Omit<
          ComponentProps<"a">,
          "type"
        >)
      | ({ as: "button" } & ComponentProps<"button">)
      | ({
          as?: "button" | undefined
          href?: string | undefined
        } & LinkOrButton<ComponentProps<"li">>)
    )) &
    LinkProps<Link>
