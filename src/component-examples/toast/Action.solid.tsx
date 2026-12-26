/** @jsxImportSource @solidjs/web */
import { Button, Toaster, toast } from "opui-css/solid"

export default function Action() {
  return (
    <>
      <Button
        id="toast-action-1-button"
        onClick={() =>
          toast("Conversation archived", {
            action: {
              label: "Undo",
              onClick: () => toast("Conversation restored"),
            },
          })
        }
        variant="filled"
      >
        Archive
      </Button>
      <Toaster aria-label="Inbox notifications" id="toast-action-1" />
    </>
  )
}
