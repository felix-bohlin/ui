import type { ComponentApi } from "../types"

export default {
  component: "Message",
  css: ["avatar", "message"],
  keyboard: [
    {
      description:
        "Moves to the buttons in the actions, such as the add reaction button, and then to the reactions. On a device that can hover, the actions show while focus is in the message. An open picker comes right after its button, and from its last emoji focus moves on while it stays open.",
      keys: ["Tab"],
    },
    {
      description:
        "On the add reaction button, opens or closes the picker. On an emoji, asks for it with a `reaction` event, closes the picker and returns focus to the button.",
      keys: ["Enter"],
    },
    {
      description:
        "Asks to check or uncheck the focused reaction with a `reaction` event. It changes when the reply is applied. On a button, works like Enter.",
      keys: ["Space"],
    },
    {
      description:
        "Closes the picker and returns focus to the add reaction button.",
      keys: ["Esc"],
    },
  ],
  options: [
    {
      description:
        "The sender, shown on the first message of a run and read by screen readers on every message.",
      group: "Author",
      part: ".ui-header",
      prop: "author",
    },
    {
      attribute: "[datetime]",
      description: "The machine-readable date and time of `time`.",
      group: "Datetime",
      part: "time",
      prop: "datetime",
    },
    {
      class: ".ui-new-author",
      default: "false",
      description:
        "Starts a new run when the author changes, for a group chat.",
      group: "New author",
      prop: "newAuthor",
    },
    {
      class: ".ui-outgoing",
      default: "false",
      description:
        "A message you sent. It aligns to the end in the primary color, or in `--ui-message-outgoing-bg-color` when a theme sets it, and its author is visually hidden.",
      group: "Outgoing",
      prop: "outgoing",
    },
    {
      class: ".ui-stretch",
      default: "false",
      description:
        "Makes the bubble as wide as a message can be, for an audio player or a picture. An `<audio>`, `<img>`, `<picture>` or `<video>` that is a direct child fills it.",
      group: "Layout",
      prop: "stretch",
    },
    {
      description: "The time as shown, at the end of the bubble.",
      group: "Time",
      part: "time",
      prop: "time",
    },
    {
      class: ".ui-typing",
      default: "false",
      description:
        "Shows animated dots instead of the content. The default slot becomes the status text for screen readers.",
      group: "Typing",
      htmlDescription:
        'Shows animated dots in the bubble. Give the bubble `role="status"` and visually hidden text.',
      prop: "typing",
    },
  ],
  page: "message",
  parts: [
    {
      description:
        "The sender's `Avatar`, from the `start` slot, shown on the last message of a run. It takes no `label`: `author` names the message.",
      selector: ".ui-avatar",
      slots: ["start"],
    },
    {
      description:
        "The bubble. Each paragraph and list item in it takes the direction of its own text, so a message in a script that runs the other way from the page's reads in its own order.",
      selector: ".ui-content",
      slots: ["default"],
    },
    {
      description: "The sender's name.",
      props: ["author"],
      selector: ".ui-header",
    },
    {
      description: "The time, and content such as a read receipt.",
      props: ["datetime", "time"],
      selector: ".ui-footer",
    },
    {
      description: "Content after the time, such as a read receipt.",
      selector: ".ui-end",
      slots: ["end"],
    },
    {
      description:
        "Buttons beside the bubble, such as a round `Button` that opens a horizontal `Menu` of emoji. On a device that can hover, they show while the message is hovered, holds focus or has a popover open.",
      selector: ".ui-actions",
      slots: ["actions"],
    },
    {
      description:
        "The `Reactions`, whose pills sit over the bottom edge of the bubble. On a device that can hover, a quick reaction nobody has used (`.ui-suggested`) shows with the actions.",
      selector: ".ui-bottom",
      slots: ["bottom"],
    },
  ],
  root: {
    description: "A message.",
    selector: "li.ui-message",
  },
  source: "Message",
} satisfies ComponentApi
