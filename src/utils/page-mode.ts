export const pageMore = () =>
  getComputedStyle(document.documentElement)
    .getPropertyValue("--ui-contrast")
    .trim() === "more"

export const onPageModeChange = (callback: () => void) => {
  const html = document.documentElement
  const classes = () => [...html.classList].toSorted().join(" ")
  let last = classes()
  new MutationObserver(() => {
    const now = classes()
    if (now === last) return
    last = now
    callback()
  }).observe(html, { attributeFilter: ["class"] })
  matchMedia("(prefers-contrast: more)").addEventListener("change", callback)
}
