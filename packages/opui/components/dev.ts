declare const process: { env: { NODE_ENV?: string } }

export const DEV =
  (import.meta as { env?: { DEV?: boolean } }).env?.DEV ??
  (typeof process !== "undefined" && process.env.NODE_ENV !== "production")

export const WARNED_ONCE =
  "This warning shows once: other instances may have the same problem."

const warned = new Set<string>()

const warnOnce = (message: string) => {
  if (warned.has(message)) return
  warned.add(message)
  console.warn(`${message} ${WARNED_ONCE}`)
}

export const hasName = (
  props: {
    "aria-label"?: unknown
    "aria-labelledby"?: unknown
    label?: unknown
  },
  slot: unknown,
) =>
  Boolean(
    props.label || slot || props["aria-label"] || props["aria-labelledby"],
  )

export const resetWarnings = () => {
  warned.clear()
}

export const warnControlAttributes = (
  component: string,
  attrs: { "aria-describedby"?: unknown; "aria-invalid"?: unknown },
) => {
  if (!DEV) return
  for (const name of ["aria-describedby", "aria-invalid"] as const) {
    if (attrs[name] != null) {
      warnOnce(
        `[OPUI ${component}] \`${name}\` goes on your control, not on the ${component}, which passes it to its root \`<div>\`.`,
      )
    }
  }
}

export const warnGroupedChecked = (
  component: string,
  grouped: unknown,
  checked: unknown,
  group = "ToggleGroup",
) => {
  if (DEV && grouped !== undefined && checked !== undefined) {
    warnOnce(
      `[OPUI ${component}] \`checked\` is ignored inside a ${group} that has a \`value\`. Set the group's \`value\` instead.`,
    )
  }
}

export const warnIgnoredCloseIcon = (component: string, icon: unknown) => {
  if (DEV && icon) {
    warnOnce(
      `[OPUI ${component}] The close icon is ignored without \`closeButton\`, since it only shows in the close button. Set \`closeButton\` to add the button.`,
    )
  }
}

export const warnMissingCloseTarget = (
  component: string,
  target: unknown,
  root: string,
) => {
  if (DEV && !target) {
    warnOnce(
      `[OPUI ${component}] \`closeButton\` adds a close button that closes a dialog through its \`id\`. Pass \`id\` on the ${root}, or outside a ${root} set \`commandfor\` to the id of the dialog to close.`,
    )
  }
}

export const warnMissingId = (
  component: string,
  id: unknown,
  attribute = "commandfor",
) => {
  if (DEV && !id) {
    warnOnce(
      `[OPUI ${component}] Missing \`id\`. Pass one and point the trigger at it with \`${attribute}\`.`,
    )
  }
}

const PARENTS = {
  CalloutIcon: [
    "Callout",
    "it renders no icon",
    'Write an empty `<svg aria-hidden="true"></svg>` first in the Callout instead, which the callout draws as its severity icon.',
  ],
  DialogTitle: [
    "Dialog",
    "no dialog's `aria-labelledby` reaches it",
    "Give the title an `id` and set the Dialog's `aria-labelledby` to it.",
  ],
  DrawerTitle: [
    "Drawer",
    "no drawer's `aria-labelledby` reaches it",
    "Give the title an `id` and set the Drawer's `aria-labelledby` to it.",
  ],
  TabsItem: [
    "Tabs",
    "its radio is a group of its own",
    "Pass the same `name` to each TabsItem.",
  ],
  TabsLabel: [
    "TabsItem",
    "it labels no tab",
    "Set `for` to the TabsItem's `id`.",
  ],
} as const

export const warnOutsideParent = (
  component: keyof typeof PARENTS,
  outside: unknown,
) => {
  if (!DEV || !outside) return
  const [parent, result, fix] = PARENTS[component]
  warnOnce(
    `[OPUI ${component}] renders outside a ${parent}, so ${result}. In Astro, a custom element, a tag held in a variable or a framework island between the ${parent} and the ${component} renders it before the ${parent} provides its context. ${fix}`,
  )
}

export const warnReplacedId = (
  component: string,
  root: string,
  id: unknown,
  generatedId: unknown,
) => {
  if (DEV && id && generatedId) {
    warnOnce(
      `[OPUI ${component}] \`id\` is replaced by the ${root.toLowerCase()}'s generated id; pass \`aria-labelledby\` on the ${root} to keep it.`,
    )
  }
}

export const warnUnboundListener = (component: string, listens: boolean) => {
  if (DEV && listens) {
    warnOnce(
      `[OPUI ${component}] \`@update:model-value\` without \`v-model\` or \`:model-value\` never fires, since nothing is bound. Bind the value with \`v-model\`, or listen for the native \`@change\`.`,
    )
  }
}

export const warnUnnamed = (component: string, named: unknown) => {
  if (DEV && !named) {
    warnOnce(
      `[OPUI ${component}] Missing accessible name. Provide a default slot, and set \`hideLabel\` to hide it visually.`,
    )
  }
}

export const warnUnnamedControl = (
  component: string,
  control: unknown,
  props: {
    "aria-label"?: unknown
    "aria-labelledby"?: unknown
    label?: unknown
  },
) => {
  if (DEV && control && !hasName(props, undefined)) {
    warnOnce(
      `[OPUI ${component}] Missing accessible name. A link or button ${component} needs \`label\`, \`aria-label\` or \`aria-labelledby\`.`,
    )
  }
}

export const warnUnnamedGroup = (
  component: string,
  props: { "aria-label"?: unknown; "aria-labelledby"?: unknown },
) => {
  if (DEV && !props["aria-label"] && !props["aria-labelledby"]) {
    warnOnce(
      `[OPUI ${component}] Missing accessible name. Name the group with \`aria-label\`, or with \`aria-labelledby\` pointing at a visible heading.`,
    )
  }
}
