/** @jsxImportSource @solidjs/web */
import { Button } from "opui-css/solid"

export default function Character() {
  return (
    <>
      <Button aria-label="Close" variant="tonal">
        <span aria-hidden="true">✕</span>
      </Button>
      <Button aria-label="Play" round variant="filled">
        <span aria-hidden="true">▶</span>
      </Button>
      <Button aria-label="More options" size="small" variant="outlined">
        <span aria-hidden="true">⋯</span>
      </Button>
    </>
  )
}
