export type BreadcrumbItemProps = {
  current?: boolean | undefined
  href?: string | undefined
  label?: string | undefined
}

export type BreadcrumbItemData = {
  current?: boolean | undefined
  href?: string | undefined
  label: string
}

export type Props = {
  size?: "small" | "medium" | undefined
} & ({ "aria-label": string } | { "aria-labelledby": string }) &
  (
    | {
        items: BreadcrumbItemData[]
        menuLabel: string
        overflow: "menu"
      }
    | {
        items?: undefined
        menuLabel?: undefined
        overflow: "menu"
      }
    | {
        items?: BreadcrumbItemData[] | undefined
        menuLabel?: undefined
        overflow?: "scroll" | "shrink" | "wrap" | undefined
      }
  )

export type Slots<S> = {
  separator?: S | undefined
}

export type BreadcrumbItemSlots<S> = {
  separator?: S | undefined
}
