/** @jsxImportSource @solidjs/web */
import { For, omit } from "solid-js"
import "../../elements/combobox.js"
import { comboboxOptions } from "./options"
import type { Props } from "./types.solid"

export default function Combobox(props: Props) {
  const rest = omit(props, "for", "items", "label")
  const items = () => (props.items === undefined ? [] : props.items)
  const label = () => (props.label === undefined ? "Suggestions" : props.label)
  const options = () => comboboxOptions(items())

  return (
    <opui-combobox {...rest}>
      <datalist id={`${props.for}-list`}>
        <For each={options()} keyed={false}>
          {(option) => (
            <option
              label={
                option().label === option().value ? undefined : option().label
              }
              value={option().value}
            />
          )}
        </For>
      </datalist>
      <ul
        aria-label={label()}
        class="ui-list"
        id={`${props.for}-listbox`}
        popover="manual"
        role="listbox"
      >
        <For each={options()} keyed={false}>
          {(option, index) => (
            <li
              aria-selected="false"
              data-value={option().value}
              id={`${props.for}-option-${index}`}
              role="option"
            >
              {option().label}
            </li>
          )}
        </For>
      </ul>
    </opui-combobox>
  )
}
