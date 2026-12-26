export type Props = {
  closedby?: "any" | "closerequest" | "none" | undefined
}

export type DialogContentProps = {}

export type DialogFooterProps = {
  align?: "start" | "end" | undefined
}

export type DialogHeaderProps =
  | {
      closeButton: boolean
      closeLabel?: string | undefined
      commandfor?: string | undefined
    }
  | {
      closeButton?: undefined
      closeLabel?: undefined
      commandfor?: undefined
    }

export type DialogHeaderSlots<S> =
  | {
      closeButton: boolean
      closeIcon?: S | undefined
    }
  | {
      closeButton?: undefined
      closeIcon?: undefined
    }

export type DialogTitleProps = {}

export type Context = {
  id?: string | undefined
  titleId?: string | undefined
}
