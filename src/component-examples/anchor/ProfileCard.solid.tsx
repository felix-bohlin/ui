/** @jsxImportSource @solidjs/web */
import {
  Anchor,
  AnchorContent,
  Avatar,
  Button,
  Card,
  CardActions,
  CardContent,
} from "opui-css/solid"

export default function ProfileCard() {
  return (
    <>
      <div>
        Booked for Friday's gig:{" "}
        <Anchor positionArea="block-end span-inline-end">
          <a
            class="ui-link"
            href="https://bassbook.example/kinga-headstock"
            interestfor="anchor-profile-card-1"
          >
            Kinga Headstock
          </a>
          <AnchorContent id="anchor-profile-card-1" popover="hint">
            <Card class="profile-card" variant="elevated">
              <CardContent>
                <div class="profile-card-identity">
                  <Avatar src="/photos/kinga-headstock.png" />
                  <div>
                    <strong>Kinga Headstock</strong>
                    <span class="ui-caption">Five-string bass</span>
                  </div>
                </div>
                <p>Fretless on the ballads, slap on everything else.</p>
                <p class="ui-caption">212 gigs, 1.4k followers</p>
              </CardContent>
              <CardActions>
                <Button size="small" variant="outlined">
                  Follow
                </Button>
              </CardActions>
            </Card>
          </AnchorContent>
        </Anchor>{" "}
        on bass.
      </div>
      <style>{`
        .profile-card {
          font-size: var(--ui-font-size-small);
          inline-size: 280px;
          margin-block-start: var(--ui-space-2);
        }

        .profile-card .ui-content {
          display: grid;
          gap: var(--ui-space-2);
        }

        .profile-card-identity {
          align-items: center;
          display: flex;
          gap: var(--ui-space-4);
        }

        .profile-card-identity > div {
          display: grid;
        }
      `}</style>
    </>
  )
}
