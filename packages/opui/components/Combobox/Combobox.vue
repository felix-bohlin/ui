<script setup lang="ts">
import "../../elements/combobox.js"
import { computed } from "vue"
import { comboboxOptions } from "./options"
import type { Props } from "./types.vue-props"

const { for: htmlFor, items = [], label = "Suggestions" } = defineProps<Props>()

const options = computed(() => comboboxOptions(items))
</script>

<template>
  <component is="opui-combobox">
    <datalist :id="`${htmlFor}-list`">
      <option
        v-for="(option, index) in options"
        :key="index"
        :label="option.label === option.value ? undefined : option.label"
        :value="option.value"
      ></option>
    </datalist>
    <ul
      :aria-label="label"
      class="ui-list"
      :id="`${htmlFor}-listbox`"
      popover="manual"
      role="listbox"
    >
      <li
        v-for="(option, index) in options"
        :key="index"
        aria-selected="false"
        :data-value="option.value"
        :id="`${htmlFor}-option-${index}`"
        role="option"
      >
        {{ option.label }}
      </li>
    </ul>
  </component>
</template>
