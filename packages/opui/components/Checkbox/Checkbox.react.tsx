import { filled } from "../attrs"
import { cx } from "../cx"
import CheckboxInput from "./CheckboxInput.react"
import { DEV, hasName, warnUnnamed } from "../dev"
import type { Props } from "./types.react"

export default function Checkbox({
  "aria-invalid": ariaInvalid,
  card,
  className,
  error,
  hideLabel,
  label,
  orientation,
  size,
  spread,
  style,
  variant,
  children,
  endText,
  ...rest
}: Props) {
  if (DEV)
    warnUnnamed("Checkbox", hasName({ ...rest, label }, filled(children)))

  return (
    <label
      className={cx([
        "ui-checkbox",
        { "ui-card": card, "ui-spread": spread },
        card && variant && variant !== "outlined" && `ui-${variant}`,
        orientation && orientation !== "horizontal" && `ui-${orientation}`,
        size && size !== "medium" && `ui-${size}`,
        className,
      ])}
      style={style}
    >
      <CheckboxInput {...rest} aria-invalid={error ? "true" : ariaInvalid} />
      {(label || filled(children)) && (
        <span className={hideLabel ? "ui-sr-only" : "ui-label"}>
          {label}
          {children}
        </span>
      )}
      {filled(endText) && <span className="ui-end-text">{endText}</span>}
    </label>
  )
}
