import { Button, Tooltip, TooltipContent } from "opui-css/react"

export default function Basics() {
  return (
    <Tooltip>
      <Button
        aria-describedby="tooltip-basics-1"
        interestfor="tooltip-basics-1"
      >
        Save
      </Button>
      <TooltipContent id="tooltip-basics-1">Save your changes</TooltipContent>
    </Tooltip>
  )
}
