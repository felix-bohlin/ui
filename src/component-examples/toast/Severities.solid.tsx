/** @jsxImportSource @solidjs/web */
import { Button, Toaster } from "opui-css/solid"

export default function Severities() {
  return (
    <>
      <Button
        command="--toast"
        commandfor="toast-severities-1"
        data-toast="Draft saved"
        variant="outlined"
      >
        Default
      </Button>
      <Button
        command="--toast"
        commandfor="toast-severities-1"
        data-toast="Couldn't save your changes"
        data-toast-severity="critical"
        variant="outlined"
      >
        Critical
      </Button>
      <Button
        command="--toast"
        commandfor="toast-severities-1"
        data-toast="A new version is available"
        data-toast-severity="info"
        variant="outlined"
      >
        Info
      </Button>
      <Button
        command="--toast"
        commandfor="toast-severities-1"
        data-toast="Export queued"
        data-toast-severity="neutral"
        variant="outlined"
      >
        Neutral
      </Button>
      <Button
        command="--toast"
        commandfor="toast-severities-1"
        data-toast="Changes saved"
        data-toast-severity="success"
        variant="outlined"
      >
        Success
      </Button>
      <Button
        command="--toast"
        commandfor="toast-severities-1"
        data-toast="Your trial ends in 3 days"
        data-toast-severity="warning"
        variant="outlined"
      >
        Warning
      </Button>
      <Toaster aria-label="Editor notifications" id="toast-severities-1" />
    </>
  )
}
