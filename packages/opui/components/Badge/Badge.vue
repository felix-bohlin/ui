<script setup lang="ts">
import { computed } from "vue"
import { useRestAttrs } from "../vue"
import { TrimmedSlot } from "../whitespace.vue"
import Anchor from "../Anchor/Anchor.vue"
import AnchorContent from "../Anchor/AnchorContent.vue"
import type { Props, Slots } from "./types.vue-props"

const { color, corner, dot, hideLabel, invisible, label } = defineProps<Props>()
defineSlots<Slots>()

defineOptions({
  inheritAttrs: false,
})

const attrs = useRestAttrs()

const hidden = computed(() => dot || hideLabel)
</script>

<template>
  <Anchor
    as="span"
    :class="[
      'ui-badge',
      { 'ui-dot': dot, 'ui-invisible': invisible },
      color && `ui-${color}`,
      corner && corner !== 'start-end' && `ui-${corner}`,
      $attrs.class,
    ]"
    v-bind="attrs"
  >
    <slot></slot>{{ " "
    }}<AnchorContent as="span">
      <span class="ui-indicator">
        <template v-if="hidden">
          <span v-if="!dot && $slots.indicator" aria-hidden="true">
            <TrimmedSlot :nodes="$slots.indicator?.()" />
          </span>
          <span v-if="label" class="ui-sr-only">{{ label }}</span>
        </template>
        <template v-else
          >{{ label }}<TrimmedSlot :nodes="$slots.indicator?.()"
        /></template>
      </span>
    </AnchorContent>
  </Anchor>
</template>
