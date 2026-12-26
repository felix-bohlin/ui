<script setup lang="ts">
import DeepButton from "opui-css/components/Button/Button.vue"
import {
  Button,
  Checkbox,
  CheckboxInput,
  Dialog,
  Radio,
  RadioInput,
  Rating,
  Switch,
  SwitchInput,
  Tabs,
  ToggleButton,
  ToggleGroup,
} from "opui-css/vue"
import { ref, useTemplateRef } from "vue"

const agreement = useTemplateRef("agreement")
const dialog = useTemplateRef("dialog")
const open = () => {
  // @ts-expect-error $el is the <dialog>, not any
  dialog.value?.$el.showDialog()
  dialog.value?.$el.showModal()
}
const focus = () => {
  // @ts-expect-error $el is the <label>, not any
  agreement.value?.$el.showModal()
  agreement.value?.$el.control?.focus()
}

const agreed = ref<boolean>()
const channels = ref<("email" | "sms")[]>([])
const muted = ref(false)
const plan = ref<string>()
const score = ref<number>()
const size = ref<"large" | "small">("small")
const tab = ref<string>()
const topics = ref<string[]>([])
const toaster = useTemplateRef("toaster")
const show = () => {
  // @ts-expect-error the ref is the element, not any
  toaster.value?.open()
  toaster.value?.show("Saved")
}
const view = ref<string>()
const views = ref<string[]>([])
</script>

<template>
  <Button variant="filled">Save</Button>
  <DeepButton variant="filled">Save</DeepButton>
  <!-- @vue-expect-error -->
  <Button variant="unknown">Save</Button>
  <!-- @vue-expect-error -->
  <DeepButton variant="unknown">Save</DeepButton>
  <Button @click="open">Open</Button>
  <Dialog id="types-dialog" ref="dialog" aria-label="Types" />
  <Button @click="focus">Focus</Button>
  <Checkbox ref="agreement" v-model="agreed" label="Agree" />
  <Checkbox v-model="muted" label="Mute" />
  <!-- @vue-expect-error -->
  <Checkbox v-slot="{ checked }" label="Checked">{{ checked }}</Checkbox>
  <Checkbox label="Terms">
    <template #end-text>Read them first</template>
  </Checkbox>
  <Checkbox label="Terms">
    <!-- @vue-expect-error -->
    <template #end-text="{ link }">Read them first</template>
  </Checkbox>
  <!-- @vue-expect-error -->
  <Checkbox v-model="score" label="Score" />
  <Checkbox v-model="topics" label="News" value="news" />
  <Checkbox v-model="channels" label="SMS" value="sms" />
  <!-- @vue-expect-error -->
  <Checkbox v-model="channels" label="Push" value="push" />
  <CheckboxInput v-model="agreed" aria-label="Agree" />
  <Radio v-model="plan" label="Basic" name="plan" value="basic" />
  <RadioInput v-model="plan" aria-label="Pro" name="plan" value="pro" />
  <Radio v-model="size" label="Large" name="size" value="large" />
  <!-- @vue-expect-error -->
  <RadioInput v-model="size" aria-label="Medium" name="size" value="medium" />
  <Rating v-model="score" label="Score" name="score" />
  <Switch v-model="agreed" label="Agree" />
  <SwitchInput v-model="muted" aria-label="Mute" />
  <!-- @vue-expect-error -->
  <SwitchInput v-model="channels" aria-label="Push" value="push" />
  <Tabs v-model="size" />
  <Tabs v-model="tab" />
  <ToggleButton v-model="muted">Mute</ToggleButton>
  <ToggleGroup v-model="size" name="size" />
  <ToggleGroup v-model="view" name="view" />
  <ToggleGroup v-model="views" multiple name="views" />
  <!-- @vue-expect-error -->
  <ToggleGroup v-model="views" name="views" />
  <opui-toaster
    ref="toaster"
    key="toaster"
    class="ui-toaster"
    close-label="Dismiss"
    :duration="5000"
    @click="show"
    @dismiss="(event) => event.preventDefault()"
  />
  <!-- @vue-expect-error -->
  <opui-toaster :close-label="5000" />
  <opui-sortable-table @sort="(event) => event.detail.direction" />
  <!-- @vue-expect-error -->
  <opui-sortable-table @sort="(event) => event.detail.unknown" />
</template>
