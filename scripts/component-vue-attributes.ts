import { objectCode, objectMembers } from "./component-emit.ts"
import {
  asFragment,
  code,
  fragment,
  join,
  named,
  needsOf,
  type Part,
  uses,
} from "./component-fragment.ts"
import { type Place, unsupported } from "./component-shared.ts"
import { vueBinding } from "./print-template.ts"

type Text = NonNullable<Part>

export type VueMember =
  | { code: Text; key: string; spread?: undefined }
  | { spread: Text }

type Plain =
  | { empty?: boolean; kind: "bind"; name: string; value: Part }
  | { kind: "text"; part: Part }

export type VueEntry =
  | Plain
  | { kind: "object"; leads?: boolean; members?: undefined; value: Part }
  | { kind: "object"; members: VueMember[] }

type Folded =
  | Plain
  | { kind: "object"; leads?: boolean; members?: string[]; value: Part }

const OBJECT = { shorthand: false }

const folded = (entry: VueEntry): Folded => {
  if (entry.kind !== "object" || entry.members === undefined) return entry
  const printable = entry.members.map((member) =>
    member.spread === undefined
      ? { code: asFragment(member.code).code, key: member.key }
      : { spread: asFragment(member.spread).code },
  )
  return {
    kind: "object",
    members: objectMembers(printable, OBJECT),
    value: fragment(
      objectCode(printable, OBJECT),
      needsOf(entry.members.map((member) => member.spread ?? member.code)),
    ),
  }
}

const led = (entries: readonly Folded[]) => {
  const objects = entries.filter((entry) => entry.kind === "object")
  const lead = objects.find((entry) => entry.leads)
  const target = objects.find((entry) => !entry.leads)
  if (lead === undefined || target === undefined) return entries
  const { value } = target
  return entries
    .filter((entry) => entry !== lead)
    .map((entry): Folded =>
      entry === target
        ? {
            kind: "object",
            members: [
              `...${asFragment(lead.value).code}`,
              `...${asFragment(value).code}`,
            ],
            value: code`{ ...${lead.value}, ...${value} }`,
          }
        : entry,
    )
}

const emptyValue = (entry: Folded) =>
  entry.kind === "bind" && entry.name === ":class" && entry.empty
    ? uses(code`classAttrs(${entry.value})`, named("../cx", "classAttrs"))
    : entry.kind === "bind" && entry.name === ":style"
      ? uses(code`styleAttrs(${entry.value})`, named("../style", "styleAttrs"))
      : undefined

const withEmptiesMerged = (entries: readonly Folded[], file: Place) => {
  const omitted = entries.flatMap((entry, at) => {
    const value = emptyValue(entry)
    return value
      ? [
          {
            at,
            styled: entry.kind === "bind" && entry.name === ":style",
            value,
          },
        ]
      : []
  })
  if (omitted.length === 0) return entries
  const objects = entries.filter((entry) => entry.kind === "object")
  if (objects.length > 1) {
    throw unsupported(
      "BC501",
      file,
      `a class list or style that can be empty next to ${objects.length} v-bind objects`,
    )
  }
  const [object] = objects
  const values = omitted.map(({ value }) => value)
  const spreads = join(
    values.map((value) => code`...${value}`),
    ", ",
  )
  const place = object ? entries.indexOf(object) : omitted[0].at
  const value = !object
    ? values.length === 1
      ? values[0]
      : code`{ ${spreads} }`
    : omitted.some(({ styled }) => styled)
      ? uses(
          code`mergeProps(${join(
            [...omitted, { at: place, value: object.value }]
              .toSorted((a, b) => a.at - b.at)
              .map((entry) => entry.value),
            ", ",
          )})`,
          named("vue", "mergeProps"),
        )
      : code`{ ${
          object.members
            ? fragment(object.members.join(", "), needsOf([object.value]))
            : code`...${object.value}`
        }, ${spreads} }`
  const dropped = new Set(omitted.map(({ at }) => at))
  return entries
    .map((entry, index): Folded =>
      index === place ? { kind: "object", value } : entry,
    )
    .filter((_, index) => index === place || !dropped.has(index))
}

const printed = (entry: Folded) =>
  entry.kind === "text"
    ? asFragment(entry.part)
    : entry.kind === "object"
      ? vueBinding("v-bind", entry.value)
      : vueBinding(entry.name, entry.value)

const KEEPS_STYLE = new Set(["attrs", "restAttrs"])

const withoutOwnStyle = (entries: readonly Folded[]) =>
  entries.some(
    (entry) =>
      entry.kind === "object" && KEEPS_STYLE.has(asFragment(entry.value).code),
  )
    ? entries.filter(
        (entry) =>
          entry.kind !== "bind" ||
          entry.name !== ":style" ||
          asFragment(entry.value).code !== "$attrs.style",
      )
    : entries

export const vueAttributeList = (entries: readonly VueEntry[], file: Place) =>
  withEmptiesMerged(
    led(
      withoutOwnStyle(entries.map(folded)).filter(
        (entry) => entry.kind !== "text" || asFragment(entry.part).code !== "",
      ),
    ),
    file,
  ).map(printed)
