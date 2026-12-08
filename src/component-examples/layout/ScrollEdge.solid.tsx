/** @jsxImportSource @solidjs/web */
import { Button, Card, CardContent, TabBar, Toolbar } from "opui-css/solid"

export default function ScrollEdge() {
  return (
    <div
      aria-label="Setlists"
      role="region"
      style="max-block-size: 20rem; overflow: auto"
      tabindex="0"
    >
      <div class="ui-layout-scroll-edge">
        <Toolbar aria-label="Setlist">
          <Button aria-label="Undo">
            <svg
              data-icon="undo"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <path
                fill="currentColor"
                d="M4.75 2c.38 0 .7.28.74.65l.01.1v5.69l4.57-4.56a6.4 6.4 0 0 1 8.88-.18l.19.18a6.4 6.4 0 0 1 0 9.06l-8.85 8.84a.75.75 0 0 1-1.06-1.06l8.85-8.84a4.9 4.9 0 0 0-6.77-7.1l-.18.16L6.56 9.5h5.69c.38 0 .7.28.74.65l.01.1c0 .38-.28.7-.65.74l-.1.01h-7.5a.75.75 0 0 1-.74-.65l-.01-.1v-7.5c0-.41.34-.75.75-.75"
              ></path>
            </svg>
          </Button>
          <Button aria-label="Share">
            <svg
              data-icon="share"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 32 32"
            >
              <path
                fill="currentColor"
                d="M14 3a1 1 0 1 1 0 2H7.5A2.5 2.5 0 0 0 5 7.5v17A2.5 2.5 0 0 0 7.5 27h17a2.5 2.5 0 0 0 2.5-2.5V19a1 1 0 1 1 2 0v5.5a4.5 4.5 0 0 1-4.5 4.5h-17A4.5 4.5 0 0 1 3 24.5v-17A4.5 4.5 0 0 1 7.5 3zm5.58-.9a1 1 0 0 1 1.07.14l10 8.5a1 1 0 0 1 0 1.52l-10 8.5A1 1 0 0 1 19 20v-3.96c-3.2.26-5.64 1.72-7.34 3.21a16 16 0 0 0-2.79 3.24A1 1 0 0 1 7 22.05v-.67a20 20 0 0 1 1.39-6.75 12.4 12.4 0 0 1 3.85-5.23A12 12 0 0 1 19 7.03V3a1 1 0 0 1 .58-.9M21 8a1 1 0 0 1-1 1c-2.93 0-5.02.81-6.54 1.98a10.4 10.4 0 0 0-3.22 4.4 17 17 0 0 0-.96 3.38q.48-.5 1.06-1.01A14.5 14.5 0 0 1 20 14a1 1 0 0 1 1 1v2.84l7.46-6.34L21 5.16z"
              ></path>
            </svg>
          </Button>
        </Toolbar>
      </div>
      <div class="ui-layout-container ui-layout-column">
        <Card variant="outlined">
          <CardContent>
            Friday at the Roxy: eleven songs, opening with the new single and
            closing with the encore everyone asks for.
          </CardContent>
        </Card>
        <Card variant="outlined">
          <CardContent>
            Acoustic set: six songs for the record store signing, in the order
            the store asked for, with a short break after the third.
          </CardContent>
        </Card>
        <Card variant="outlined">
          <CardContent>
            Festival warm-up: a 25-minute set for the side stage, with the two
            covers the organizers approved.
          </CardContent>
        </Card>
        <Card variant="outlined">
          <CardContent>
            Rehearsal list: the songs that still need work, with the tempo each
            one should reach before the tour.
          </CardContent>
        </Card>
        <Card variant="outlined">
          <CardContent>
            Radio session: three songs and a short interview, recorded live in
            one take on Tuesday morning.
          </CardContent>
        </Card>
      </div>
      <div class="ui-layout-scroll-edge ui-block-end">
        <TabBar aria-label="Sections">
          <Button aria-current="page" href="#">
            <svg
              data-icon="home"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <path
                fill="currentColor"
                d="M10.55 2.53c.84-.7 2.06-.7 2.9 0l6.75 5.7c.5.42.8 1.05.8 1.71v9.31c0 .97-.78 1.75-1.75 1.75h-3.5c-.97 0-1.75-.78-1.75-1.75v-5a.25.25 0 0 0-.25-.25h-3.5a.25.25 0 0 0-.25.25v5c0 .97-.78 1.75-1.75 1.75h-3.5C3.78 21 3 20.22 3 19.25v-9.3c0-.67.3-1.3.8-1.73zm1.93 1.15a.75.75 0 0 0-.96 0l-6.75 5.7a.8.8 0 0 0-.27.56v9.31c0 .14.11.25.25.25h3.5q.23-.01.25-.25v-5c0-.97.78-1.75 1.75-1.75h3.5c.97 0 1.75.78 1.75 1.75v5q.02.23.25.25h3.5q.23-.01.25-.25v-9.3q0-.36-.27-.58z"
              ></path>
            </svg>
            <span class="ui-text">Home</span>
          </Button>
          <Button href="#">
            <svg
              data-icon="search"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <path
                fill="currentColor"
                d="M16.1 17.16a8 8 0 1 1 1.06-1.06l4.62 4.62a.75.75 0 1 1-1.06 1.06zM17.5 11a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0"
              ></path>
            </svg>
            <span class="ui-text">Search</span>
          </Button>
          <Button href="#">
            <svg
              data-icon="person"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 32 32"
            >
              <path
                fill="currentColor"
                d="M16 16a7 7 0 1 0 0-14 7 7 0 0 0 0 14m-8.5 2A3.5 3.5 0 0 0 4 21.5v.5c0 2.4 1.52 4.42 3.68 5.8A15.7 15.7 0 0 0 16 30c3.2 0 6.14-.82 8.32-2.2C26.48 26.41 28 24.4 28 22v-.5a3.5 3.5 0 0 0-3.5-3.5z"
              ></path>
            </svg>
            <span class="ui-text">Profile</span>
          </Button>
        </TabBar>
      </div>
    </div>
  )
}
