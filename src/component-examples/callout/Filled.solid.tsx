/** @jsxImportSource @solidjs/web */
import { Callout, CalloutContent, CalloutIcon } from "opui-css/solid"

export default function Filled() {
  return (
    <>
      <Callout severity="critical" variant="filled">
        <CalloutIcon />
        <CalloutContent>
          <h3>Payment failed</h3>
          <p>Update your card by Friday to keep Bassbook Gold.</p>
        </CalloutContent>
      </Callout>
      <Callout severity="success" variant="filled">
        <CalloutIcon />
        <CalloutContent>
          Woohoo, your pedalboard changes were saved.
        </CalloutContent>
      </Callout>
      <Callout color="accent" variant="filled">
        <CalloutContent>Funk night starts Friday at 8 pm.</CalloutContent>
      </Callout>
    </>
  )
}
