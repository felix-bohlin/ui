/** @jsxImportSource @solidjs/web */
import { Button, Tooltip, TooltipContent } from "opui-css/solid"

export default function Arrow() {
  return (
    <Tooltip arrow>
      <Button aria-describedby="tooltip-arrow-1" interestfor="tooltip-arrow-1">
        Save
      </Button>
      <TooltipContent id="tooltip-arrow-1">Save your changes</TooltipContent>
    </Tooltip>
  )
}
