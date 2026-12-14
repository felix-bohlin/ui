<script setup lang="ts">
import { computed, inject } from "vue"
import { TrimmedSlot } from "../whitespace.vue"
import Button from "../Button/Button.vue"
import { DrawerKey } from "./context.vue"
import { DEV, warnIgnoredCloseIcon, warnMissingCloseTarget } from "../dev"
import type {
  DrawerHeaderProps as Props,
  DrawerHeaderSlots,
} from "./types.vue-props"

const {
  closeButton = undefined,
  closeLabel = "Close",
  commandfor,
} = defineProps<Props>()
const slots = defineSlots<DrawerHeaderSlots>()

const drawer = inject(DrawerKey, undefined)

const target = computed(() => commandfor ?? drawer?.id)

if (DEV && closeButton)
  warnMissingCloseTarget("DrawerHeader", target.value, "Drawer")

if (DEV && closeButton === undefined)
  warnIgnoredCloseIcon("DrawerHeader", slots["close-icon"])
</script>

<template>
  <div class="ui-header">
    <TrimmedSlot :nodes="$slots.default?.()" /><Button
      v-if="closeButton"
      :aria-label="closeLabel"
      command="close"
      :commandfor="target"
      round
      size="small"
    >
      <slot v-if="$slots['close-icon']" name="close-icon"></slot>
      <svg
        v-else
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        width="32"
        height="32"
        viewBox="0 0 32 32"
      ></svg>
    </Button>
  </div>
</template>
