/** @jsxImportSource @solidjs/web */
import { Button, Toaster } from "opui-css/solid"

export default function Container() {
  return (
    <>
      <div class="toast-stage">
        <Button
          command="--toast"
          commandfor="toast-container-1"
          data-toast="Checkpoint reached"
          variant="outlined"
        >
          Show a toast
        </Button>
      </div>
      <Toaster
        align="center"
        aria-label="Stage notifications"
        class="toast-stage-toaster"
        id="toast-container-1"
      />
      <style>{`
        .toast-stage {
          anchor-name: --toast-stage;
          background-color: var(--ui-surface-tonal);
          border-radius: var(--ui-radius);
          min-block-size: 16rem;
          padding: var(--ui-space-4);
        }

        @supports (position-area: center) {
          .toast-stage-toaster > ol {
            max-inline-size: calc(100% - 2 * var(--_inset-inline));
            place-self: end center;
            position-anchor: --toast-stage;
            position-area: center;
          }
        }
      `}</style>
    </>
  )
}
