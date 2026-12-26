<script setup lang="ts">
import { Field, StepButton } from "opui-css/vue"
</script>

<template>
  <Field auto-fit for="number-field-validation-1" label="Bandmates">
    <input id="number-field-validation-1" min="1" required type="number" />
    <template #start>
      <StepButton command="--step-down" for="number-field-validation-1" />
    </template>
    <template #end>
      <StepButton command="--step-up" for="number-field-validation-1" />
    </template>
  </Field>
  <Field
    auto-fit
    end-text="Only 4 left in stock."
    for="number-field-validation-2"
    label="Quantity"
  >
    <input
      aria-describedby="number-field-validation-2-end-text"
      aria-invalid="true"
      id="number-field-validation-2"
      max="4"
      min="1"
      type="number"
      :value.attr="'6'"
    />
    <template #start>
      <StepButton command="--step-down" for="number-field-validation-2" />
    </template>
    <template #end>
      <StepButton command="--step-up" for="number-field-validation-2" />
    </template>
  </Field>
</template>
