<script setup>
import { ref } from "vue"
import Outer from "./Outer.vue"

const attrs = ref({ title: "Hint" })
</script>

<template>
  <Outer v-bind="attrs">Hover me</Outer>
  <button @click="attrs = {}">Remove the title</button>
</template>
