/** @jsxImportSource @solidjs/web */
import { dynamic } from "@solidjs/web"
import { children, type Component, omit, Show } from "solid-js"
import { defined, filled } from "../attrs"
import { disabledLink, tagAttrs } from "../tag"
import { cx } from "../cx"
import type { Props } from "./types.solid"

export default function ListItem<Link extends Component<any> = Component<any>>(
  props: Props<Link>,
) {
  const rest = omit(
    props,
    "as",
    "borderBottom",
    "borderTop",
    "choice",
    "class",
    "color",
    "disabled",
    "for",
    "href",
    "inset",
    "children",
    "actions",
    "description",
    "end",
    "iconChecked",
    "label",
    "start",
    "startActions",
    "submenu",
  )
  const resolvedActions = children(() => props.actions)
  const resolvedChildren = children(() => props.children)
  const resolvedDescription = children(() => props.description)
  const resolvedEnd = children(() => props.end)
  const resolvedIconChecked = children(() => props.iconChecked)
  const resolvedLabel = children(() => props.label)
  const resolvedStart = children(() => props.start)
  const resolvedStartActions = children(() => props.startActions)
  const hasControl = () =>
    props.choice === "checkbox" ||
    props.choice === "radio" ||
    props.choice === "switch"
  const tag = () =>
    hasControl()
      ? "label"
      : disabledLink(props.as, props.disabled)
        ? "a"
        : (props.as ?? (props.href ? "a" : undefined))
  const Tag = dynamic(tag)
  const phrasing = () => {
    const TagValue = tag()
    return TagValue === "label" || TagValue === "button"
  }
  const restOnItem = () => hasControl() || !tag()
  const hasLabel = () => filled(resolvedLabel())
  const hasDescription = () => filled(resolvedDescription())
  const tagFor = () => (hasControl() ? props.for : undefined)

  return (
    <li
      class={cx([
        {
          "ui-border-bottom": props.borderBottom,
          "ui-border-top": props.borderTop,
          "ui-inset": props.inset,
        },
        props.color && `ui-${props.color}`,
        props.class,
      ])}
      {...(restOnItem() ? (rest as object) : {})}
    >
      {filled(resolvedStartActions()) && (
        <div class="ui-actions">{resolvedStartActions()}</div>
      )}
      {phrasing() ? (
        <Tag
          class={cx([hasControl() && `ui-${props.choice}`])}
          for={tagFor()}
          {...(hasControl() ? {} : tagAttrs(tag(), props.disabled, props.href))}
          {...defined(restOnItem() ? {} : (rest as object))}
        >
          {filled(resolvedStart()) && (
            <span class="ui-start">{resolvedStart()}</span>
          )}{" "}
          {hasLabel() || hasDescription() ? (
            <span class="ui-text">
              {hasLabel() && <span>{resolvedLabel()}</span>}{" "}
              {hasDescription() && <span>{resolvedDescription()}</span>}{" "}
              {resolvedChildren()}
            </span>
          ) : (
            resolvedChildren()
          )}{" "}
          {filled(resolvedEnd()) && <span class="ui-end">{resolvedEnd()}</span>}{" "}
          {filled(resolvedIconChecked()) && (
            <span aria-hidden="true" class="ui-icon-checked">
              {resolvedIconChecked()}
            </span>
          )}
        </Tag>
      ) : (
        <Show
          when={tag()}
          fallback={
            <>
              {filled(resolvedStart()) && (
                <div class="ui-start">{resolvedStart()}</div>
              )}{" "}
              {hasLabel() || hasDescription() ? (
                <div class="ui-text">
                  {hasLabel() && <p>{resolvedLabel()}</p>}
                  {hasDescription() && <p>{resolvedDescription()}</p>}
                  {resolvedChildren()}
                </div>
              ) : (
                resolvedChildren()
              )}{" "}
              {filled(resolvedEnd()) && (
                <div class="ui-end">{resolvedEnd()}</div>
              )}{" "}
              {filled(resolvedIconChecked()) && (
                <span aria-hidden="true" class="ui-icon-checked">
                  {resolvedIconChecked()}
                </span>
              )}
            </>
          }
        >
          {(shownTag) => (
            <Tag
              {...tagAttrs(shownTag(), props.disabled, props.href)}
              {...defined(restOnItem() ? {} : (rest as object))}
            >
              {filled(resolvedStart()) && (
                <div class="ui-start">{resolvedStart()}</div>
              )}{" "}
              {hasLabel() || hasDescription() ? (
                <div class="ui-text">
                  {hasLabel() && <p>{resolvedLabel()}</p>}
                  {hasDescription() && <p>{resolvedDescription()}</p>}
                  {resolvedChildren()}
                </div>
              ) : (
                resolvedChildren()
              )}{" "}
              {filled(resolvedEnd()) && (
                <div class="ui-end">{resolvedEnd()}</div>
              )}{" "}
              {filled(resolvedIconChecked()) && (
                <span aria-hidden="true" class="ui-icon-checked">
                  {resolvedIconChecked()}
                </span>
              )}
            </Tag>
          )}
        </Show>
      )}
      {filled(resolvedActions()) && (
        <div class="ui-actions">{resolvedActions()}</div>
      )}
      {props.submenu}
    </li>
  )
}
