/** @jsxImportSource @solidjs/web */
import {
  Anchor,
  AnchorContent,
  Button,
  Card,
  CardContent,
} from "opui-css/solid"

export default function AlwaysVisible() {
  return (
    <>
      <Anchor positionArea="inline-end">
        <Button variant="outlined">Share setlist</Button>
        <AnchorContent>
          <Card class="coach-mark" variant="tonal">
            <CardContent>
              <strong>New</strong> Send a setlist to the whole band at once.
            </CardContent>
          </Card>
        </AnchorContent>
      </Anchor>
      <style>{`
        .coach-mark {
          font-size: var(--ui-font-size-body);
          margin-inline-start: var(--ui-space-2);
          max-inline-size: 220px;
        }
      `}</style>
    </>
  )
}
