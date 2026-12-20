<script setup lang="ts" generic="Model extends TabsModel | undefined">
import {
  computed,
  type HTMLAttributes,
  provide,
  reactive,
  useAttrs,
  useId,
  useModel,
} from "vue"
import { type ModelEmits, useBound } from "../vue"
import { TabsKey } from "./context.vue"
import { DEV, warnUnnamedGroup } from "../dev"
import type {
  PropsWithModel as Props,
  Slots,
  TabsModel,
} from "./types.vue-props"

const { name, orientation, overflow, role, stretch, variant, ...props } =
  defineProps<Props<Model>>()
defineSlots<Slots>()
defineEmits<ModelEmits<Model>>()

const attrs = useAttrs() as HTMLAttributes

const model = useModel(props, "modelValue")

const bound = useBound()

const uid = useId()

const groupName = computed(() => name || `tabs-${uid}`)

if (DEV && role === "radiogroup") warnUnnamedGroup("Tabs", attrs)

const change = (event: Event) => {
  const input = event.target
  if (
    !bound.value ||
    !(input instanceof HTMLInputElement) ||
    input.name !== groupName.value
  )
    return
  model.value = input.value as typeof model.value
}

provide(TabsKey, reactive({ bound, groupName, value: model }))
</script>

<template>
  <div
    :class="[
      'ui-tabs',
      orientation === 'vertical' && 'ui-vertical',
      overflow && overflow !== 'scroll' && `ui-overflow-${overflow}`,
      stretch && 'ui-stretch',
      variant && variant !== 'tonal' && `ui-${variant}`,
    ]"
    :role="role"
    @change="change"
  >
    <slot />
  </div>
</template>
