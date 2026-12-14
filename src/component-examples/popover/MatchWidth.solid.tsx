/** @jsxImportSource @solidjs/web */
import { Button, Popover } from "opui-css/solid"

export default function MatchWidth() {
  return (
    <>
      <Button
        command="toggle-popover"
        commandfor="popover-match-width-1"
        variant="outlined"
      >
        Studio B, Saturday 14:00
      </Button>
      <Popover id="popover-match-width-1" matchWidth>
        <p>Two hours, with the backline and a drum kit included.</p>
      </Popover>
    </>
  )
}
