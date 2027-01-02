<script setup lang="ts">
import { Button, Chip, ListItem } from "opui-css/vue"

const props = defineProps<{ href?: string | undefined; label: string }>()
</script>

<template>
  <Button :href="props.href">{{ props.label }}</Button>
  <Chip :href="props.href" :label="props.label" />
  <ul>
    <ListItem
      :as="props.href ? undefined : 'button'"
      :href="props.href"
      :label="props.label"
    />
  </ul>
</template>
