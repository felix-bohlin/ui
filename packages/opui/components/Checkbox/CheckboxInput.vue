<script setup lang="ts" generic="Model extends CheckboxModel | undefined">
import "../../elements/checkbox.js"
import { type IntrinsicElementAttributes, useModel } from "vue"
import { type ModelEmits, useBound, useRestAttrs } from "../vue"
import { defined } from "../attrs"
import { classAttrs } from "../cx"
import type {
  CheckboxInputPropsWithModel as Props,
  CheckboxModel,
} from "./types.vue-props"

const { indeterminate, value, ...props } = defineProps<Props<Model>>()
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
    :data-indeterminate="indeterminate ? '' : undefined"
    v-bind="{ ...defined({ ...attrs, value }), ...classAttrs($attrs.class) }"
    v-model="model"
  />
  <input
    v-else
    type="checkbox"
    :data-indeterminate="indeterminate ? '' : undefined"
    v-bind="{ ...defined({ ...attrs, value }), ...classAttrs($attrs.class) }"
  />
</template>
