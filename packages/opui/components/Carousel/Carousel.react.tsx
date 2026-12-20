import { cx } from "../cx"
import { counterLabel, cssString, styleObject } from "../style"
import type { Props } from "./types.react"

export default function Carousel({
  align,
  aspectRatio,
  buttons,
  className,
  itemsPerView,
  markerLabel,
  markers,
  nextLabel,
  orientation,
  peek,
  persistentButtons,
  previousLabel,
  role,
  stretch,
  style,
  children,
  ...rest
}: Props) {
  return (
    <ul
      className={cx([
        "ui-carousel",
        {
          "ui-markers": markers,
          "ui-peek": peek,
          "ui-persistent-buttons": persistentButtons,
          "ui-stretch": stretch,
          "ui-vertical": orientation === "vertical",
        },
        align && align !== "start" && `ui-align-${align}`,
        buttons && buttons !== "inside" && `ui-buttons-${buttons}`,
        className,
      ])}
      style={styleObject(
        {
          "--_button-next-label": nextLabel && cssString(nextLabel),
          "--_button-previous-label": previousLabel && cssString(previousLabel),
          "--_items-per-view": itemsPerView,
          "--_marker-label":
            markerLabel && counterLabel(markerLabel, "ui-carousel-item"),
          "--_media-aspect-ratio": aspectRatio,
        },
        style,
      )}
      role={role ?? "list"}
      {...rest}
    >
      {children}
    </ul>
  )
}
