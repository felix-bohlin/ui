/** @jsxImportSource @solidjs/web */
import { Button, List, ListItem } from "opui-css/solid"

export default function RowActions() {
  return (
    <List>
      <ListItem
        actions={
          <Button
            aria-label="Add Flatwound Lullaby to favorites"
            round
            size="small"
          >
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
                d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28z"
              ></path>
            </svg>
          </Button>
        }
        aria-current="page"
        description="The Low Enders"
        href="#row-actions"
        label="Flatwound Lullaby"
        startActions={
          <Button aria-label="Play Flatwound Lullaby" round size="small">
            <svg
              data-icon="play"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <path fill="currentColor" d="M8 5v14l11-7z"></path>
            </svg>
          </Button>
        }
      />
      <ListItem
        actions={
          <Button
            aria-label="Add Root Note Forever to favorites"
            round
            size="small"
          >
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
                d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28z"
              ></path>
            </svg>
          </Button>
        }
        description="Kinga Headstock"
        href="#row-actions"
        label="Root Note Forever"
        startActions={
          <Button aria-label="Play Root Note Forever" round size="small">
            <svg
              data-icon="play"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <path fill="currentColor" d="M8 5v14l11-7z"></path>
            </svg>
          </Button>
        }
      />
      <ListItem
        actions={
          <Button
            aria-label="Add Slap Break of Doom to favorites"
            round
            size="small"
          >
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
                d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28z"
              ></path>
            </svg>
          </Button>
        }
        description="Damian Thump"
        href="#row-actions"
        label="Slap Break of Doom"
        startActions={
          <Button aria-label="Play Slap Break of Doom" round size="small">
            <svg
              data-icon="play"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <path fill="currentColor" d="M8 5v14l11-7z"></path>
            </svg>
          </Button>
        }
      />
    </List>
  )
}
