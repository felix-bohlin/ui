import type * as Base from "./types"
import type { ComponentProps } from "@solidjs/web"
import type { Component } from "solid-js"

export type Props = Base.Props<Component<any>> &
  (
    | ({ as?: "div"; href?: never } & ComponentProps<"div">)
    | ({ as: "button" } & ComponentProps<"button"> & Base.Named)
    | ({ as?: "a" | Component<any> } & Omit<ComponentProps<"a">, "shape"> &
        Base.Named)
  )

export type AvatarGroupProps = Base.AvatarGroupProps & ComponentProps<"div">
