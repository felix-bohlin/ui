/** @jsxImportSource @solidjs/web */
import { Button, Popover } from "opui-css/solid"

export default function Placement() {
  return (
    <>
      <Button
        command="toggle-popover"
        commandfor="popover-placement-1"
        variant="outlined"
      >
        Block end
      </Button>
      <Popover id="popover-placement-1">
        <p>Below the trigger.</p>
      </Popover>

      <Button
        command="toggle-popover"
        commandfor="popover-placement-2"
        variant="outlined"
      >
        Block start
      </Button>
      <Popover id="popover-placement-2" side="block-start">
        <p>Above the trigger.</p>
      </Popover>

      <Button
        command="toggle-popover"
        commandfor="popover-placement-3"
        variant="outlined"
      >
        Inline end
      </Button>
      <Popover id="popover-placement-3" side="inline-end">
        <p>After the trigger.</p>
      </Popover>

      <Button
        command="toggle-popover"
        commandfor="popover-placement-4"
        variant="outlined"
      >
        Inline start
      </Button>
      <Popover id="popover-placement-4" side="inline-start">
        <p>Before the trigger.</p>
      </Popover>

      <Button
        command="toggle-popover"
        commandfor="popover-placement-5"
        variant="outlined"
      >
        Align center
      </Button>
      <Popover align="center" id="popover-placement-5">
        <p>Centered on the trigger.</p>
      </Popover>

      <Button
        command="toggle-popover"
        commandfor="popover-placement-6"
        variant="outlined"
      >
        Align end
      </Button>
      <Popover align="end" id="popover-placement-6">
        <p>Lined up with the end of the trigger.</p>
      </Popover>
    </>
  )
}
