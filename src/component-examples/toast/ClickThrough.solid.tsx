/** @jsxImportSource @solidjs/web */
import { Button, Toaster } from "opui-css/solid"

export default function ClickThrough() {
  return (
    <>
      <Button
        command="--toast"
        commandfor="toast-click-through-1"
        data-toast="Tap the woodpile to pick up a log"
        variant="outlined"
      >
        Show a tip
      </Button>
      <Toaster aria-label="Game tips" clickThrough id="toast-click-through-1" />
    </>
  )
}
