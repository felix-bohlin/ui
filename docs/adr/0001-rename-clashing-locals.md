# A port renames the author's local when a name clashes

Each port of a component binds names of its own next to the ones in the Astro file: `cx` in React, `attrs` and `emit` in Vue, `index` in every loop. When the two meet, the compiler renames the local in that port (`{ cx: cxProp }`, `attrsItem`) and leaves the other ports, and the public name of a prop or slot in all of them, as written. It used to refuse the component, so a new helper or model kind could turn a name that compiled for years into an error, and the Astro file had to know the internals of four frameworks.

## Considered options

- **Refuse the name** and ask the author to rename it: simple, but every name a port adds later is a breaking change for the components.
- **Reserve a prefix** for the ports' own names (`_attrs`, `$cx`): no clash and no renaming, but every generated file would read worse for the sake of the few that clash.
- **Rename the port's own name** instead of the author's: the names in the guides, the docs and the other generated files (`attrs`, `rest`, `uid`) would differ from one component to the next.

## Consequences

- A port reports every name it binds (`bound`, `enclosing` and `reads` in `scripts/component-names.ts`). One it leaves out can clash without a rename, so `tests/unit/component-names.test.ts` reads the names back from the generated code of every component.
- Two public names that are the same prop in a framework, such as a slot named `children` next to the default one, can't be renamed and are still refused (BC213).
