/** @jsxImportSource @solidjs/web */
import { Button, Toolbar } from "opui-css/solid"

export default function Basics() {
  return (
    <Toolbar aria-label="Edit">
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
      <Button aria-label="Edit">
        <svg
          data-icon="edit"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 32 32"
        >
          <path
            fill="currentColor"
            d="M21.65 3.43a4.89 4.89 0 1 1 6.91 6.92l-.9.9-6.91-6.91zm-2.31 2.32L4.36 20.73a3.7 3.7 0 0 0-1 1.84l-1.34 6.22a1 1 0 0 0 1.19 1.19l6.22-1.34a3.7 3.7 0 0 0 1.84-1l14.98-14.98z"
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
      <Button aria-label="Delete">
        <svg
          data-icon="delete"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 32 32"
        >
          <path
            fill="currentColor"
            d="M13.5 6.5V7h5v-.5a2.5 2.5 0 0 0-5 0m-2 .5v-.5a4.5 4.5 0 1 1 9 0V7H28a1 1 0 1 1 0 2h-1.5l-1.9 16.57A5 5 0 0 1 19.63 30h-7.26a5 5 0 0 1-4.97-4.43L5.5 9H4a1 1 0 0 1 0-2zM9.39 25.34A3 3 0 0 0 12.37 28h7.26a3 3 0 0 0 2.98-2.66L24.48 9H7.52zM13 12.5a1 1 0 0 1 1 1v10a1 1 0 1 1-2 0v-10a1 1 0 0 1 1-1m7 1a1 1 0 1 0-2 0v10a1 1 0 1 0 2 0z"
          ></path>
        </svg>
      </Button>
    </Toolbar>
  )
}
