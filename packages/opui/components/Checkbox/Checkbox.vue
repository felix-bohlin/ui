<script setup lang="ts" generic="Model extends CheckboxModel | undefined">
import { useModel } from "vue"
import { type ModelEmits, useBound, useInputAttrs } from "../vue"
import { TrimmedSlot } from "../whitespace.vue"
import CheckboxInput from "./CheckboxInput.vue"
import { DEV, hasName, warnUnnamed } from "../dev"
import { styleAttrs } from "../style"
import type {
  PropsWithModel as Props,
  CheckboxModel,
  Slots,
} from "./types.vue-props"

const {
  card,
  endText,
  error,
  hideLabel,
  indeterminate,
  label,
  orientation,
  size,
  spread,
  value,
  variant,
  ...props
} = defineProps<Props<Model>>()
const slots = defineSlots<Slots>()
defineEmits<ModelEmits<Model>>()

defineOptions({
  inheritAttrs: false,
})

const attrs = useInputAttrs()

const model = useModel(props, "modelValue")

const bound = useBound()

if (DEV)
  warnUnnamed("Checkbox", hasName({ ...attrs.value, label }, slots.default))
</script>

<template>
  <label
    :class="[
      'ui-checkbox',
      { 'ui-card': card, 'ui-spread': spread },
      card && variant && variant !== 'outlined' && `ui-${variant}`,
      orientation && orientation !== 'horizontal' && `ui-${orientation}`,
      size && size !== 'medium' && `ui-${size}`,
      $attrs.class,
    ]"
    v-bind="styleAttrs($attrs.style)"
  >
    <CheckboxInput
      v-if="bound"
      v-bind="attrs"
      :indeterminate="indeterminate"
      :value="value"
      :aria-invalid="error ? 'true' : attrs['aria-invalid']"
      v-model="model"
    />
    <CheckboxInput
      v-else
      v-bind="attrs"
      :indeterminate="indeterminate"
      :value="value"
      :aria-invalid="error ? 'true' : attrs['aria-invalid']"
    />
    <span
      v-if="label || $slots.default"
      :class="hideLabel ? 'ui-sr-only' : 'ui-label'"
      >{{ label }}<TrimmedSlot :nodes="$slots.default?.()"
    /></span>
    <span v-if="endText || $slots['end-text']" class="ui-end-text">
      {{ endText }}{{ " " }}<slot name="end-text"></slot>
    </span>
  </label>
</template>
