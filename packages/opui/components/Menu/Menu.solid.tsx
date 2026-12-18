/** @jsxImportSource @solidjs/web */
import { dynamic } from "@solidjs/web"
import { children, type Component, For, omit, untrack } from "solid-js"
import "../../elements/close-on-navigate.js"
import "../../elements/menu.js"
import { defined, filled } from "../attrs"
import { MenuContext, useMenuContext } from "./context.solid"
import { DEV, warnMissingId } from "../dev"
import { disabledLink, tagAttrs } from "../tag"
import { cx } from "../cx"
import type { Props } from "./types.solid"

export default function Menu<Link extends Component<any> = Component<any>>(
  props: Props<Link>,
) {
  const rest = omit(
    props,
    "align",
    "bordered",
    "class",
    "dense",
    "id",
    "items",
    "orientation",
    "popover",
    "side",
    "children",
    "iconChecked",
  )
  const parent = useMenuContext()
  const popover = () => (props.popover === undefined ? "auto" : props.popover)
  const rootId = () => parent?.rootId ?? props.id
  if (DEV)
    untrack(() => {
      warnMissingId("Menu", props.id)
    })

  return (
    <MenuContext
      value={{
        get rootId() {
          return rootId()
        },
      }}
    >
      <menu
        class={[
          "ui-menu",
          {
            "ui-align-center": props.align === "center",
            "ui-align-end": props.align === "end",
            "ui-bordered": props.bordered,
            "ui-dense": props.dense,
          },
          props.orientation &&
            props.orientation !== "vertical" &&
            `ui-${props.orientation}`,
          props.side && props.side !== "block-end" && `ui-${props.side}`,
          props.class,
        ]}
        focusgroup={props.orientation === "horizontal" ? "menu inline" : "menu"}
        id={props.id}
        popover={popover() === "auto" ? "" : popover()}
        {...defined(rest)}
      >
        <For each={props.items} keyed={false}>
          {(item) => {
            const itemRest = () =>
              omit(
                item(),
                "as",
                "borderTop",
                "color",
                "disabled",
                "href",
                "keepOpen",
                "label",
                "shortcut",
              )
            const tag = () =>
              disabledLink(item().as, item().disabled)
                ? "a"
                : (item().as ?? (item().href ? "a" : "button"))
            const Tag = dynamic(tag)
            const closes = () =>
              !item().href &&
              !item().keepOpen &&
              !item().disabled &&
              itemRest().type !== "submit" &&
              itemRest().type !== "reset"
            const command = () => (closes() ? "hide-popover" : undefined)
            const commandfor = () => (closes() ? rootId() : undefined)
            const tagKeepOpen = () => (item().keepOpen ? "" : undefined)
            const resolvedIconChecked = children(() => props.iconChecked)
            return (
              <li
                class={cx([
                  { "ui-border-top": item().borderTop },
                  item().color && `ui-${item().color}`,
                ])}
              >
                <Tag
                  {...tagAttrs(tag(), item().disabled, item().href)}
                  command={command()}
                  commandfor={commandfor()}
                  data-keep-open={tagKeepOpen()}
                  {...defined(itemRest())}
                >
                  <div class="ui-text">
                    <p>{item().label}</p>
                  </div>
                  {item().shortcut && (
                    <div class="ui-end">
                      <kbd>{item().shortcut}</kbd>
                    </div>
                  )}{" "}
                  {filled(resolvedIconChecked()) && (
                    <span aria-hidden="true" class="ui-icon-checked">
                      {resolvedIconChecked()}
                    </span>
                  )}
                </Tag>
              </li>
            )
          }}
        </For>
        {props.children}
      </menu>
    </MenuContext>
  )
}
