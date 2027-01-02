const DURATION = 550

const EASING = "cubic-bezier(0.3, 0, 0.1, 1)"

const RECENT = 1000

let pressed = { time: -RECENT, x: 0, y: 0 }

let running: ViewTransition | null = null

if (typeof document !== "undefined") {
  document.addEventListener(
    "click",
    ({ clientX, clientY, detail, timeStamp }) => {
      if (detail > 0) pressed = { time: timeStamp, x: clientX, y: clientY }
    },
    { capture: true },
  )
}

const originOf = () => {
  if (performance.now() - pressed.time < RECENT) return pressed
  const box = document.activeElement?.getBoundingClientRect()
  return box && box.width > 0 && document.activeElement !== document.body
    ? { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    : { x: innerWidth / 2, y: innerHeight / 2 }
}

export const revealRadius = (
  { x, y }: { x: number; y: number },
  width: number,
  height: number,
) => Math.ceil(Math.hypot(Math.max(x, width - x), Math.max(y, height - y)))

export const reveal = (update: () => void) => {
  const root = document.documentElement
  if (
    typeof document.startViewTransition !== "function" ||
    document.hidden ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    update()
    return
  }
  const origin = originOf()
  const at = `at ${Math.round(origin.x)}px ${Math.round(origin.y)}px`
  root.dataset.reveal = ""
  const transition = document.startViewTransition(update)
  running = transition
  transition.ready
    .then(() =>
      root.animate(
        {
          clipPath: [
            `circle(0 ${at})`,
            `circle(${revealRadius(origin, innerWidth, innerHeight)}px ${at})`,
          ],
        },
        {
          duration: DURATION,
          easing: EASING,
          pseudoElement: "::view-transition-new(root)",
        },
      ),
    )
    .catch(() => {})
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (running !== transition) return
      running = null
      delete root.dataset.reveal
    })
}
