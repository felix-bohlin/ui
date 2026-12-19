/** @jsxImportSource @solidjs/web */
import { children, omit, untrack } from "solid-js"
import { filled } from "../attrs"
import CheckboxInput from "./CheckboxInput.solid"
import { DEV, hasName, warnUnnamed } from "../dev"
import type { Props } from "./types.solid"

export default function Checkbox(props: Props) {
  const rest = omit(
    props,
    "aria-invalid",
    "card",
    "class",
    "error",
    "hideLabel",
    "label",
    "orientation",
    "size",
    "spread",
    "style",
    "variant",
    "children",
    "endText",
  )
  const resolvedChildren = children(() => props.children)
  const resolvedEndText = children(() => props.endText)
  if (DEV)
    untrack(() => {
      warnUnnamed("Checkbox", hasName(props, filled(resolvedChildren())))
    })
  const invalid = () => (props.error ? "true" : props["aria-invalid"])

  return (
    <label
      class={[
        "ui-checkbox",
        { "ui-card": props.card, "ui-spread": props.spread },
        props.card &&
          props.variant &&
          props.variant !== "outlined" &&
          `ui-${props.variant}`,
        props.orientation &&
          props.orientation !== "horizontal" &&
          `ui-${props.orientation}`,
        props.size && props.size !== "medium" && `ui-${props.size}`,
        props.class,
      ]}
      style={props.style}
    >
      <CheckboxInput {...rest} aria-invalid={invalid()} />
      {(props.label || filled(resolvedChildren())) && (
        <span class={props.hideLabel ? "ui-sr-only" : "ui-label"}>
          {props.label}
          {resolvedChildren()}
        </span>
      )}
      {filled(resolvedEndText()) && (
        <span class="ui-end-text">{resolvedEndText()}</span>
      )}
    </label>
  )
}
