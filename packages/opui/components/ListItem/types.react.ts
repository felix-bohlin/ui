import type * as Base from "./types"
import type { ComponentProps, ComponentType, ReactNode } from "react"
import type { LinkProps } from "../react"

type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type Props<Link extends ComponentType<any> = ComponentType<any>> =
  (Without<Base.Props<Link>, "description" | "for" | "label"> & {
    htmlFor?: Base.Props["for"]
  } & Base.Slots<ReactNode> &
    (
      | ({ as?: never; href?: never } & ComponentProps<"li">)
      | ({ as?: "a" | Link; href: string } & Omit<ComponentProps<"a">, "type">)
      | ({ as: "button" } & ComponentProps<"button">)
    )) &
    LinkProps<Link>
