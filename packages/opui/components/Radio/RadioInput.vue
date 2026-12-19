<script setup lang="ts" generic="Model extends RadioModel | undefined">
import { type IntrinsicElementAttributes, useModel } from "vue"
import { type ModelEmits, useBound, useRestAttrs } from "../vue"
import { defined } from "../attrs"
import { classAttrs } from "../cx"
import type {
  RadioInputPropsWithModel as Props,
  RadioModel,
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
    type="radio"
    v-bind="{ ...defined({ ...attrs, value }), ...classAttrs($attrs.class) }"
    v-model="model"
  />
  <input
    v-else
    type="radio"
    v-bind="{ ...defined({ ...attrs, value }), ...classAttrs($attrs.class) }"
  />
</template>
