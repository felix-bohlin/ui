<script setup lang="ts">
import { FileUpload } from "opui-css/vue"
</script>

<template>
  <FileUpload
    accept="image/*"
    description="Eller släpp dem här. PNG eller JPG."
    :items="[
      {
        label: 'kinga-headstock.png',
        preview: '/photos/kinga-headstock.png',
        progress: 0.3,
        state: 'uploading',
        value: 'kinga',
      },
      {
        description: 'Anslutningen bröts.',
        label: 'adam-groove.png',
        preview: '/photos/adam-groove.png',
        retry: true,
        state: 'error',
        value: 'adam',
      },
    ]"
    label="Välj foton"
    lang="sv"
    multiple
    progress-label="Laddar upp {label}"
    remove-label="Ta bort {label} från listan"
    retry-label="Försök igen med {label}"
  />
</template>
