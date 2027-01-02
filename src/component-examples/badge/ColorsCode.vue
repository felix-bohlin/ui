<script setup lang="ts">
import { Badge } from "opui-css/vue"
</script>

<template>
  <Badge color="accent" hide-label label="12 unread messages">
    <svg aria-hidden="true"><!-- --></svg>
    <template #indicator>12</template>
  </Badge>
  <Badge color="critical" hide-label label="12 unread messages">
    <svg aria-hidden="true"><!-- --></svg>
    <template #indicator>12</template>
  </Badge>
  <Badge color="info" hide-label label="12 unread messages">
    <svg aria-hidden="true"><!-- --></svg>
    <template #indicator>12</template>
  </Badge>
  <Badge color="neutral" hide-label label="12 unread messages">
    <svg aria-hidden="true"><!-- --></svg>
    <template #indicator>12</template>
  </Badge>
  <Badge color="success" hide-label label="12 unread messages">
    <svg aria-hidden="true"><!-- --></svg>
    <template #indicator>12</template>
  </Badge>
  <Badge color="warning" hide-label label="12 unread messages">
    <svg aria-hidden="true"><!-- --></svg>
    <template #indicator>12</template>
  </Badge>
</template>
