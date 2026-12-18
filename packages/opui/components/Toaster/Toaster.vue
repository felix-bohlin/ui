<script setup lang="ts">
import "../../elements/toaster.js"
import { useRestAttrs } from "../vue"
import { DEV, warnMissingId } from "../dev"
import { defined } from "../attrs"
import type { Props } from "./types.vue-props"

const { align, closeLabel, duration, id, limit, side } = defineProps<Props>()

defineOptions({
  inheritAttrs: false,
})

const attrs = useRestAttrs()

if (DEV) warnMissingId("Toaster", id)
</script>

<template>
  <component
    is="opui-toaster"
    :class="[
      'ui-toaster',
      side && side !== 'block-end' && `ui-${side}`,
      align && align !== 'end' && `ui-align-${align}`,
      $attrs.class,
    ]"
    :close-label="closeLabel"
    :duration="duration"
    :id="id"
    :limit="limit"
    role="region"
    v-bind="defined(attrs)"
  >
    <ol popover="manual"></ol>
    <div class="ui-sr-only" role="status"></div>
    <div class="ui-sr-only" role="alert"></div>
  </component>
</template>
