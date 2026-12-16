/** @jsxImportSource @solidjs/web */
import { Button, Toaster } from "opui-css/solid"

export default function Position() {
  return (
    <>
      <div class="example-row">
        <Button
          command="--toast"
          commandfor="toast-position-1"
          data-toast="Top start"
          variant="outlined"
        >
          Top start
        </Button>
        <Button
          command="--toast"
          commandfor="toast-position-2"
          data-toast="Top center"
          variant="outlined"
        >
          Top center
        </Button>
        <Button
          command="--toast"
          commandfor="toast-position-3"
          data-toast="Top end"
          variant="outlined"
        >
          Top end
        </Button>
      </div>
      <div class="example-row">
        <Button
          command="--toast"
          commandfor="toast-position-4"
          data-toast="Bottom start"
          variant="outlined"
        >
          Bottom start
        </Button>
        <Button
          command="--toast"
          commandfor="toast-position-5"
          data-toast="Bottom center"
          variant="outlined"
        >
          Bottom center
        </Button>
        <Button
          command="--toast"
          commandfor="toast-position-6"
          data-toast="Bottom end"
          variant="outlined"
        >
          Bottom end
        </Button>
      </div>
      <Toaster
        align="start"
        aria-label="Top start notifications"
        id="toast-position-1"
        side="block-start"
      />
      <Toaster
        align="center"
        aria-label="Top center notifications"
        id="toast-position-2"
        side="block-start"
      />
      <Toaster
        aria-label="Top end notifications"
        id="toast-position-3"
        side="block-start"
      />
      <Toaster
        align="start"
        aria-label="Bottom start notifications"
        id="toast-position-4"
      />
      <Toaster
        align="center"
        aria-label="Bottom center notifications"
        id="toast-position-5"
      />
      <Toaster aria-label="Bottom end notifications" id="toast-position-6" />
    </>
  )
}
