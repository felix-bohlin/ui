/** @jsxImportSource @solidjs/web */
import { Button, Popover } from "opui-css/solid"

export default function Basics() {
  return (
    <>
      <Button
        command="toggle-popover"
        commandfor="popover-basics-1"
        variant="outlined"
      >
        Shipping
      </Button>
      <Popover id="popover-basics-1">
        <p>Orders ship within two business days. Tracking arrives by email.</p>
      </Popover>
    </>
  )
}
