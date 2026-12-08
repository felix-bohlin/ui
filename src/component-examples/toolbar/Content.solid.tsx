/** @jsxImportSource @solidjs/web */
import { Button, Toolbar } from "opui-css/solid"

export default function Content() {
  return (
    <Toolbar aria-label="Photo">
      <Button aria-label="Favorite">
        <svg
          data-icon="star"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
        >
          <path
            fill="currentColor"
            d="M10.79 3.1c.5-1 1.92-1 2.42 0l2.36 4.78 5.27.77c1.1.16 1.55 1.52.75 2.3l-3.82 3.72.9 5.25a1.35 1.35 0 0 1-1.96 1.42L12 18.86l-4.72 2.48a1.35 1.35 0 0 1-1.96-1.42l.9-5.25-3.81-3.72c-.8-.78-.36-2.14.75-2.3l5.27-.77zm1.2.94L9.75 8.6c-.2.4-.58.68-1.02.74l-5.05.74 3.66 3.56c.32.3.46.76.39 1.2l-.87 5.02 4.52-2.37c.4-.2.86-.2 1.26 0l4.51 2.37-.86-5.03c-.07-.43.07-.88.39-1.2l3.65-3.55-5.05-.74a1.4 1.4 0 0 1-1.01-.74z"
          ></path>
        </svg>
      </Button>
      <Button>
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
        <span class="ui-text">Share</span>
      </Button>
      <Button variant="filled">Done</Button>
    </Toolbar>
  )
}
