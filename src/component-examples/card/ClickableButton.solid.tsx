/** @jsxImportSource @solidjs/web */
import { Card, CardContent, CardHeader } from "opui-css/solid"

export default function ClickableButton() {
  return (
    <>
      <Card variant="outlined">
        <CardHeader>
          <h3>
            <button class="ui-card-link" type="button">
              Lesson 1
            </button>
          </h3>
        </CardHeader>
        <CardContent>Root notes, and why the drummer needs them.</CardContent>
      </Card>

      <Card variant="outlined">
        <CardHeader>
          <h3>
            <button class="ui-card-link" disabled type="button">
              Lesson 2
            </button>
          </h3>
        </CardHeader>
        <CardContent>Slap basics. Finish lesson 1 to unlock it.</CardContent>
      </Card>
    </>
  )
}
