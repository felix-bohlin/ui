/** @jsxImportSource @solidjs/web */
import { Button, ControlGroup } from "opui-css/solid"

export default function Toolbar() {
  return (
    <ControlGroup aria-label="Clipboard" role="toolbar" variant="outlined">
      <Button>Cut</Button>
      <Button>Copy</Button>
      <Button disabled>Paste</Button>
    </ControlGroup>
  )
}
