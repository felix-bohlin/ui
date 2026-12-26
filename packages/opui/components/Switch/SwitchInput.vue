<script setup lang="ts" generic="Model extends SwitchModel | undefined">
import { type IntrinsicElementAttributes, useModel } from "vue"
import { type ModelEmits, useBound, useRestAttrs } from "../vue"
import { defined } from "../attrs"
import { classAttrs } from "../cx"
import type {
  SwitchInputPropsWithModel as Props,
  SwitchModel,
} from "./types.vue-props"

const { value, ...props } = defineProps<Props<Model>>()
defineEmits<ModelEmits<Model>>()

defineOptions({
  inheritAttrs: false,
})

const attrs = useRestAttrs<IntrinsicElementAttributes["input"]>()

const model = useModel(props, "modelValue")

const bound = useBound()
</script>

<template>
  <input
    v-if="bound"
    type="checkbox"
    role="switch"
    v-bind="{ ...defined({ ...attrs, value }), ...classAttrs($attrs.class) }"
    v-model="model"
  />
  <input
    v-else
    type="checkbox"
    role="switch"
    v-bind="{ ...defined({ ...attrs, value }), ...classAttrs($attrs.class) }"
  />
</template>
