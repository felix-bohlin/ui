<script setup lang="ts">
import "../../elements/sortable-table.js"
import { vHydrated } from "../vue"
import type { Props, Emits, Slots } from "./types.vue-props"

const { ascendingLabel, descendingLabel, reorder } = defineProps<Props>()
defineSlots<Slots>()
const emit = defineEmits<Emits>()
</script>

<template>
  <opui-sortable-table
    :ascending-label="ascendingLabel"
    class="ui-sortable-table"
    :descending-label="descendingLabel"
    :reorder="reorder ? '' : undefined"
    @sort="emit('sort', $event)"
    data-hydrating=""
    v-hydrated
  >
    <slot />{{ " " }}<span class="ui-sr-only" role="status" />
  </opui-sortable-table>
</template>
