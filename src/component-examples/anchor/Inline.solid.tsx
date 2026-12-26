/** @jsxImportSource @solidjs/web */
import { Anchor, AnchorContent } from "opui-css/solid"

export default function Inline() {
  return (
    <>
      <p>
        Kinga lowered the{" "}
        <Anchor as="span" positionArea="block-end span-inline-end">
          <a
            class="ui-link"
            href="https://bassbook.example/glossary/action"
            interestfor="anchor-inline-1"
          >
            action
          </a>
          <AnchorContent
            as="span"
            class="term-definition"
            id="anchor-inline-1"
            popover="hint"
          >
            How high the strings sit above the frets. Lower is easier to play,
            but can buzz.
          </AnchorContent>
        </Anchor>{" "}
        on her five-string before the tour.
      </p>
      <style>{`
        .term-definition {
          background-color: var(--ui-surface-overlay);
          border: 1px solid var(--ui-border-color-raised);
          border-radius: var(--ui-radius);
          box-shadow: var(--ui-shadow-overlay);
          font-size: var(--ui-font-size-small);
          margin-block-start: var(--ui-space-1);
          max-inline-size: 240px;
          padding: var(--ui-space-2) var(--ui-space-3);
        }
      `}</style>
    </>
  )
}
