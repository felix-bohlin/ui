<script setup lang="ts">
import "../../elements/toaster.js"
import { useRestAttrs, vHydrated } from "../vue"
import { DEV, warnMissingId } from "../dev"
import { defined } from "../attrs"
import type { Props, Emits } from "./types.vue-props"

const { align, clickThrough, closeLabel, duration, id, limit, side } =
  defineProps<Props>()
const emit = defineEmits<Emits>()

defineOptions({
  inheritAttrs: false,
})

const attrs = useRestAttrs()

if (DEV) warnMissingId("Toaster", id)
</script>

<template>
  <opui-toaster
    :class="[
      'ui-toaster',
      side && side !== 'block-end' && `ui-${side}`,
      align && align !== 'end' && `ui-align-${align}`,
      clickThrough && 'ui-click-through',
      $attrs.class,
    ]"
    :close-label="closeLabel"
    :duration="duration"
    :id="id"
    :limit="limit"
    role="region"
    v-bind="defined(attrs)"
    @dismiss="emit('dismiss', $event)"
    data-hydrating=""
    v-hydrated
  >
    <ol popover="manual" />
    <div class="ui-sr-only" role="status" />
    <div class="ui-sr-only" role="alert" />
  </opui-toaster>
</template>
