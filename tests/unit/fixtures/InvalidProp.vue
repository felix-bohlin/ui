<script setup lang="ts">
import Field from "../../../packages/opui/components/Field/Field.vue"

const control = 1 as unknown as string
</script>

<template>
  <Field :for="control" label="Name">
    <input id="name" />
  </Field>
</template>
