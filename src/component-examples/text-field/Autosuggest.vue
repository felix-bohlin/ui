<script setup lang="ts">
import { Field } from "opui-css/vue"
</script>

<template>
  <Field for="text-field-autosuggest-1" label="Bassists">
    <input
      id="text-field-autosuggest-1"
      list="text-field-autosuggest-1-list"
      placeholder="Search bassists"
    />
    <datalist id="text-field-autosuggest-1-list">
      <option value="Adam Groove" />
      <option value="Kinga Headstock" />
      <option value="Mohini Hertz" />
    </datalist>
  </Field>

  <Field for="text-field-autosuggest-2" label="Emails" variant="filled">
    <input
      id="text-field-autosuggest-2"
      list="text-field-autosuggest-2-list"
      placeholder="name@bassmail.example"
      type="email"
    />
    <datalist id="text-field-autosuggest-2-list">
      <option value="adam@bassmail.example" />
      <option value="kinga@bassmail.example" />
      <option value="mohini@bassmail.example" />
    </datalist>
  </Field>
</template>
