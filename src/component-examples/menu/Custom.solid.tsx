/** @jsxImportSource @solidjs/web */
import { Button, ListItem, Menu } from "opui-css/solid"

export default function Custom() {
  return (
    <>
      <Button
        aria-label="More actions"
        command="toggle-popover"
        commandfor="menu-custom-1"
        round
        size="small"
      >
        <svg
          data-icon="more-vertical"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
        >
          <path
            fill="currentColor"
            d="M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4m0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4m0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4"
          ></path>
        </svg>
      </Button>
      <Menu id="menu-custom-1">
        <li class="ui-heading">Document</li>
        <ListItem
          as="button"
          command="hide-popover"
          commandfor="menu-custom-1"
          end={<kbd>F2</kbd>}
          label="Rename"
          start={
            <svg
              data-icon="edit"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <path
                fill="currentColor"
                d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75z"
              ></path>
            </svg>
          }
        />
        <ListItem
          as="button"
          command="hide-popover"
          commandfor="menu-custom-1"
          end={<kbd>Ctrl+C</kbd>}
          label="Copy"
          start={
            <svg
              data-icon="copy"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <path
                fill="currentColor"
                d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2m0 16H8V7h11z"
              ></path>
            </svg>
          }
        />
        <ListItem
          href="/guide/getting-started/"
          label="Open in new tab"
          start={
            <svg
              data-icon="open"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <path
                fill="currentColor"
                d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3z"
              ></path>
            </svg>
          }
          target="_blank"
        />
        <ListItem
          as="button"
          borderTop
          color="critical"
          command="hide-popover"
          commandfor="menu-custom-1"
          label="Delete"
          start={
            <svg
              data-icon="delete"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <path
                fill="currentColor"
                d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z"
              ></path>
            </svg>
          }
        />
      </Menu>
    </>
  )
}
