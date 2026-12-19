<script setup lang="ts" generic="Model extends SwitchModel | undefined">
import { useModel } from "vue"
import { type ModelEmits, useBound, useInputAttrs } from "../vue"
import { TrimmedSlot } from "../whitespace.vue"
import SwitchInput from "./SwitchInput.vue"
import { DEV, hasName, warnUnnamed } from "../dev"
import { styleAttrs } from "../style"
import type {
  PropsWithModel as Props,
  Slots,
  SwitchModel,
} from "./types.vue-props"

const {
  card,
  endText,
  error,
  hideLabel,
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
  warnUnnamed("Switch", hasName({ ...attrs.value, label }, slots.default))
</script>

<template>
  <label
    :class="[
      'ui-switch',
      { 'ui-card': card, 'ui-spread': spread },
      card && variant && variant !== 'outlined' && `ui-${variant}`,
      orientation && orientation !== 'horizontal' && `ui-${orientation}`,
      size && size !== 'medium' && `ui-${size}`,
      $attrs.class,
    ]"
    v-bind="styleAttrs($attrs.style)"
  >
    <span
      v-if="$slots['icon-unchecked']"
      class="ui-icon-unchecked"
      aria-hidden="true"
    >
      <slot name="icon-unchecked"></slot> </span
    >{{ " "
    }}<span
      v-if="$slots['icon-checked']"
      class="ui-icon-checked"
      aria-hidden="true"
    >
      <slot name="icon-checked"></slot> </span
    >{{ " "
    }}<SwitchInput
      v-if="bound"
      v-bind="attrs"
      :value="value"
      :aria-invalid="error ? 'true' : attrs['aria-invalid']"
      v-model="model"
    />
    <SwitchInput
      v-else
      v-bind="attrs"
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
