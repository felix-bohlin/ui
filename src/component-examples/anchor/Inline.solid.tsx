/** @jsxImportSource @solidjs/web */
import { Anchor, AnchorContent } from "opui-css/solid"

export default function Inline() {
  return (
    <>
      <p>
        Menus open in the{" "}
        <Anchor as="span" positionArea="block-end span-inline-end">
          <a
            class="ui-link"
            href="https://developer.mozilla.org/en-US/docs/Glossary/Top_layer"
            interestfor="anchor-inline-1"
          >
            top layer
          </a>
          <AnchorContent
            as="span"
            class="term-definition"
            id="anchor-inline-1"
            popover="hint"
          >
            A layer above the page where the browser shows popovers and modal
            dialogs, whatever their z-index.
          </AnchorContent>
        </Anchor>{" "}
        of the page, so no parent clips them.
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
