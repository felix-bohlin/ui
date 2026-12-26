/** @jsxImportSource @solidjs/web */
import { Badge } from "opui-css/solid"

export default function ColorsCode() {
  return (
    <>
      <Badge color="accent" hideLabel indicator="12" label="12 unread messages">
        <svg aria-hidden="true">{/* */}</svg>
      </Badge>
      <Badge
        color="critical"
        hideLabel
        indicator="12"
        label="12 unread messages"
      >
        <svg aria-hidden="true">{/* */}</svg>
      </Badge>
      <Badge color="info" hideLabel indicator="12" label="12 unread messages">
        <svg aria-hidden="true">{/* */}</svg>
      </Badge>
      <Badge
        color="neutral"
        hideLabel
        indicator="12"
        label="12 unread messages"
      >
        <svg aria-hidden="true">{/* */}</svg>
      </Badge>
      <Badge
        color="success"
        hideLabel
        indicator="12"
        label="12 unread messages"
      >
        <svg aria-hidden="true">{/* */}</svg>
      </Badge>
      <Badge
        color="warning"
        hideLabel
        indicator="12"
        label="12 unread messages"
      >
        <svg aria-hidden="true">{/* */}</svg>
      </Badge>
    </>
  )
}
