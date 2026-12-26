/** @jsxImportSource @solidjs/web */
import {
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Form,
} from "opui-css/solid"

export default function FormExample() {
  return (
    <>
      <Button
        command="show-modal"
        commandfor="dialog-form-1"
        variant="outlined"
      >
        New setlist
      </Button>

      <Dialog id="dialog-form-1">
        <DialogHeader closeButton closeLabel="Close">
          <DialogTitle>New setlist</DialogTitle>
        </DialogHeader>
        <DialogContent>
          <Form action="#form" id="dialog-form-1-form" method="dialog">
            <Field for="dialog-form-1-name" label="Name">
              <input id="dialog-form-1-name" name="name" required type="text" />
            </Field>
            <Checkbox label="Share with the band" name="shared" />
          </Form>
        </DialogContent>
        <DialogFooter>
          <Button command="close" commandfor="dialog-form-1" type="button">
            Cancel
          </Button>
          <Button form="dialog-form-1-form" type="submit" variant="filled">
            Create
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  )
}
