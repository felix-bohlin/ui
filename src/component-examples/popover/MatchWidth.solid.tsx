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
        Friday at The Low End, 21:00
      </Button>
      <Popover id="popover-match-width-1" matchWidth>
        <p>Doors at 20:00. The venue has a bass cab, so bring your head.</p>
      </Popover>
    </>
  )
}
