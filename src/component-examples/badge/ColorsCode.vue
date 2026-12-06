<script setup lang="ts">
import { Badge } from "opui-css/vue"
</script>

<template>
  <Badge color="accent" hideLabel label="12 unread messages">
    <svg aria-hidden="true"><!-- --></svg>
    <template #indicator>12</template>
  </Badge>
  <Badge color="critical" hideLabel label="12 unread messages">
    <svg aria-hidden="true"><!-- --></svg>
    <template #indicator>12</template>
  </Badge>
  <Badge color="info" hideLabel label="12 unread messages">
    <svg aria-hidden="true"><!-- --></svg>
    <template #indicator>12</template>
  </Badge>
  <Badge color="neutral" hideLabel label="12 unread messages">
    <svg aria-hidden="true"><!-- --></svg>
    <template #indicator>12</template>
  </Badge>
  <Badge color="success" hideLabel label="12 unread messages">
    <svg aria-hidden="true"><!-- --></svg>
    <template #indicator>12</template>
  </Badge>
  <Badge color="warning" hideLabel label="12 unread messages">
    <svg aria-hidden="true"><!-- --></svg>
    <template #indicator>12</template>
  </Badge>
</template>
