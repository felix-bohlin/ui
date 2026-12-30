import { Button, Checkbox, Chip, ListItem } from "opui-css/solid"

export function Wrapper(props: { label?: string; size?: "small" | "large" }) {
  return <Checkbox label={props.label} size={props.size} />
}

export function LinkOrButton(props: {
  href?: string | undefined
  label: string
}) {
  return (
    <>
      <Button href={props.href}>{props.label}</Button>
      <Chip href={props.href} label={props.label} />
      <ListItem
        as={props.href ? undefined : "button"}
        class="row"
        href={props.href}
        label={props.label}
      />
    </>
  )
}
