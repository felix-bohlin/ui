import { Button, Checkbox, Chip, ListItem } from "opui-css/react"

export function Wrapper({
  label,
  size,
}: {
  label?: string
  size?: "small" | "large"
}) {
  return <Checkbox label={label} size={size} />
}

export function LinkOrButton({
  href,
  label,
}: {
  href?: string | undefined
  label: string
}) {
  return (
    <>
      <Button disabled={!label} href={href}>
        {label}
      </Button>
      <Chip href={href} label={label} />
      <ul>
        <ListItem
          as={href ? undefined : "button"}
          className="row"
          href={href}
          label={label}
        />
      </ul>
      {/* @ts-expect-error */}
      <Button as="a">{label}</Button>
      {/* @ts-expect-error */}
      <Button href={1}>{label}</Button>
    </>
  )
}

export const events = (
  <>
    <Button onClick={(event) => event.currentTarget.form}>Save</Button>
    <Button href="/" onClick={(event) => event.currentTarget.href}>
      Home
    </Button>
  </>
)
