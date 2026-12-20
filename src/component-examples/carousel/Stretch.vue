<script setup lang="ts">
import { Card, Carousel } from "opui-css/vue"
</script>

<template>
  <Carousel
    aria-label="Destinations"
    buttons="outside"
    :items-per-view="3"
    stretch
  >
    <li>
      <Card style="min-block-size: 6rem" variant="tonal" />
    </li>
    <li>
      <Card style="min-block-size: 10rem" variant="tonal" />
    </li>
    <li>
      <Card style="min-block-size: 4rem" variant="tonal" />
    </li>
    <li>
      <Card style="min-block-size: 8rem" variant="tonal" />
    </li>
    <li>
      <Card style="min-block-size: 5rem" variant="tonal" />
    </li>
  </Carousel>
</template>
