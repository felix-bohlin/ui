/** @jsxImportSource @solidjs/web */
import { Anchor, AnchorContent, Card, CardHeader } from "opui-css/solid"

export default function LinkPreview() {
  return (
    <>
      <div>
        Before the tour, read{" "}
        <Anchor positionArea="block-end span-inline-end">
          <a
            class="ui-link"
            href="https://bassbook.example/blog/restring-a-five-string"
            interestfor="anchor-link-preview-1"
          >
            How to restring a five-string
          </a>
          <AnchorContent id="anchor-link-preview-1" popover="hint">
            <Card class="link-preview" variant="elevated">
              <img src="https://picsum.photos/id/1018/800/450" alt="" />
              <CardHeader>
                <p class="ui-caption">bassbook.example</p>
                <h3>How to restring a five-string</h3>
                <p>Fresh strings in ten minutes, without losing your setup.</p>
              </CardHeader>
            </Card>
          </AnchorContent>
        </Anchor>{" "}
        on the Bassbook blog.
      </div>
      <style>{`
        .link-preview {
          inline-size: 280px;
          margin-block-start: var(--ui-space-2);
        }

        .link-preview img {
          aspect-ratio: 16 / 9;
          inline-size: 100%;
          object-fit: cover;
        }

        .link-preview hgroup {
          padding-block-start: 0;
        }

        .link-preview h3 {
          font-size: var(--ui-font-size-400);
          margin-block: var(--ui-space-1);
        }
      `}</style>
    </>
  )
}
