/** @jsxImportSource @solidjs/web */
import { Button, Tooltip, TooltipContent } from "opui-css/solid"

export default function Position() {
  return (
    <div class="example-compass">
      <Tooltip positionArea="block-start">
        <Button
          aria-describedby="tooltip-position-1"
          interestfor="tooltip-position-1"
        >
          Top
        </Button>
        <TooltipContent id="tooltip-position-1">Above</TooltipContent>
      </Tooltip>
      <Tooltip positionArea="inline-start">
        <Button
          aria-describedby="tooltip-position-2"
          interestfor="tooltip-position-2"
        >
          Start
        </Button>
        <TooltipContent id="tooltip-position-2">Before</TooltipContent>
      </Tooltip>
      <Tooltip positionArea="inline-end">
        <Button
          aria-describedby="tooltip-position-3"
          interestfor="tooltip-position-3"
        >
          End
        </Button>
        <TooltipContent id="tooltip-position-3">After</TooltipContent>
      </Tooltip>
      <Tooltip positionArea="block-end">
        <Button
          aria-describedby="tooltip-position-4"
          interestfor="tooltip-position-4"
        >
          Bottom
        </Button>
        <TooltipContent id="tooltip-position-4">Below</TooltipContent>
      </Tooltip>
    </div>
  )
}
