<script setup lang="ts">
import { inject } from "vue"
import { TabsKey } from "./context.vue"
import { DEV, warnOutsideParent } from "../dev"
import type { TabsLabelProps as Props, Slots } from "./types.vue-props"

const { for: htmlFor } = defineProps<Props>()
defineSlots<Slots>()

const tabs = inject(TabsKey, undefined)

if (DEV) warnOutsideParent("TabsLabel", !tabs && !htmlFor)
</script>

<template>
  <label :for="htmlFor || tabs?.tabId" class="ui-label">
    <slot></slot>
  </label>
</template>
