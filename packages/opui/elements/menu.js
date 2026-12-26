const KEY = Symbol.for("opui-menu")

const ITEM =
  '.ui-menu > li > :is(a[href], button:is([type="reset"], [type="submit"])):not([data-keep-open])'

const SUBMENU = ".ui-menu > li > button + .ui-menu"

const close = (event) => {
  const item = event.target.closest?.(ITEM)
  if (!item) return
  let menu = item.closest(".ui-menu")
  for (
    let outer = menu;
    outer;
    outer = outer.parentElement?.closest(".ui-menu")
  ) {
    menu = outer
  }
  if (menu.matches(":popover-open")) menu.hidePopover()
}

const returnFocus = (event) => {
  const submenu = event.target
  if (
    event.newState !== "closed" ||
    !submenu.matches(SUBMENU) ||
    !submenu.contains(document.activeElement)
  ) {
    return
  }
  submenu.addEventListener(
    "toggle",
    () => {
      const { activeElement, body } = document
      const item = submenu.previousElementSibling
      if (
        !submenu.matches(":popover-open") &&
        item?.closest(".ui-menu:popover-open") &&
        (!activeElement ||
          activeElement === body ||
          submenu.contains(activeElement))
      ) {
        item.focus()
      }
    },
    { once: true },
  )
}

const { document } = globalThis
if (document && !document[KEY]) {
  document[KEY] = true
  document.addEventListener("beforetoggle", returnFocus, true)
  document.addEventListener("click", close)
}

export {}
