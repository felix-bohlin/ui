export type Props = {
  author?: string | undefined
  datetime?: string | undefined
  newAuthor?: boolean | undefined
  outgoing?: boolean | undefined
  stretch?: boolean | undefined
  time?: string | undefined
  typing?: boolean | undefined
}

export type MessageListProps = {
  /** A chat between two people: no message shows its author's name or avatar, since the chat's own title names the other person. Screen readers still hear who wrote each message. */
  direct?: boolean | undefined
}

export type Slots<S> = {
  actions?: S | undefined
  bottom?: S | undefined
  end?: S | undefined
  start?: S | undefined
}
