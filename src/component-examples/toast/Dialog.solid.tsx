/** @jsxImportSource @solidjs/web */
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Toaster,
} from "opui-css/solid"

export default function DialogExample() {
  return (
    <>
      <Button
        command="show-modal"
        commandfor="toast-dialog-1"
        variant="outlined"
      >
        Edit profile
      </Button>

      <Dialog id="toast-dialog-1">
        <DialogHeader closeButton>
          <DialogTitle>Profile</DialogTitle>
        </DialogHeader>
        <DialogContent>
          <p>Your name and photo are shown next to your posts.</p>
        </DialogContent>
        <DialogFooter>
          <Button
            command="--toast"
            commandfor="toast-dialog-1-toaster"
            data-toast="Profile saved"
            data-toast-severity="success"
            variant="filled"
          >
            Save
          </Button>
        </DialogFooter>
        <Toaster
          aria-label="Profile notifications"
          id="toast-dialog-1-toaster"
        />
      </Dialog>
    </>
  )
}
