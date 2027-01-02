export type Props = {
  backdrop?: "blurred" | "transparent" | undefined
  closedby?: "any" | "closerequest" | "none" | undefined
  closeOnNavigate?: boolean | undefined
  id: string
  scrollLock?: boolean | undefined
  side?: "block-end" | "block-start" | "inline-end" | "inline-start" | undefined
}

export type DrawerContentProps = {}

export type DrawerFooterProps = {
  align?: "start" | "end" | undefined
}

export type DrawerHeaderProps =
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

export type DrawerHeaderSlots<S> =
  | {
      closeButton: boolean
      closeIcon?: S | undefined
    }
  | {
      closeButton?: undefined
      closeIcon?: undefined
    }

export type DrawerTitleProps = {}

export type Context = {
  id: string
  titleId?: string | undefined
}
