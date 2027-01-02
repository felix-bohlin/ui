<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue"
import { Combobox, Field } from "opui-css/vue"

const items = ref(["Adam Groove", "Kinga Headstock", "Mohini Hertz"])

const replace = (event: Event) => {
  items.value = (event as CustomEvent<string[]>).detail
}

onMounted(() => addEventListener("opui-scenario-items", replace))

onBeforeUnmount(() => removeEventListener("opui-scenario-items", replace))
</script>

<template>
  <Field for="scenario-combobox" label="Bassist">
    <input id="scenario-combobox" list="scenario-combobox-list" />
    <Combobox for="scenario-combobox" :items="items" />
  </Field>
</template>
