"use client"

import "../../elements/combobox.js"
import { comboboxOptions } from "./options"
import type { Props } from "./types.react"

export default function Combobox({
  htmlFor,
  items = [],
  label = "Suggestions",
  ...rest
}: Props) {
  const options = comboboxOptions(items)

  return (
    <opui-combobox {...rest}>
      <datalist id={`${htmlFor}-list`}>
        {options.map((option, index) => (
          <option
            key={index}
            label={option.label === option.value ? undefined : option.label}
            value={option.value}
          />
        ))}
      </datalist>
      <ul
        aria-label={label}
        className="ui-list"
        id={`${htmlFor}-listbox`}
        popover="manual"
        role="listbox"
      >
        {options.map((option, index) => (
          <li
            key={index}
            aria-selected="false"
            data-value={option.value}
            id={`${htmlFor}-option-${index}`}
            role="option"
          >
            {option.label}
          </li>
        ))}
      </ul>
    </opui-combobox>
  )
}
