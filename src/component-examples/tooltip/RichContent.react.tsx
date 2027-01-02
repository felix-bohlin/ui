import { Button, Tooltip, TooltipContent } from "opui-css/react"

export default function RichContent() {
  return (
    <Tooltip>
      <Button
        aria-describedby="tooltip-rich-content-1"
        interestfor="tooltip-rich-content-1"
      >
        Keyboard shortcuts
      </Button>
      <TooltipContent id="tooltip-rich-content-1">
        Press <kbd>⌘</kbd> + <kbd>K</kbd> to open the command palette.
      </TooltipContent>
    </Tooltip>
  )
}
