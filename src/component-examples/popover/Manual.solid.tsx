/** @jsxImportSource @solidjs/web */
import { Button, Popover } from "opui-css/solid"

export default function Manual() {
  return (
    <>
      <Button
        command="toggle-popover"
        commandfor="popover-manual-1"
        variant="outlined"
      >
        Tips
      </Button>
      <Popover id="popover-manual-1" popover="manual">
        <div class="ui-layout-column ui-gap-small">
          <p>Press Space to start and stop the metronome.</p>
          <div class="ui-layout-row ui-align-end">
            <Button
              command="hide-popover"
              commandfor="popover-manual-1"
              size="small"
              variant="outlined"
            >
              Got it
            </Button>
          </div>
        </div>
      </Popover>
    </>
  )
}
