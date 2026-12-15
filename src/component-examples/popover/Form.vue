<script setup lang="ts">
import { Button, Field, Popover } from "opui-css/vue"
</script>

<template>
  <Button
    command="toggle-popover"
    commandfor="popover-form-1"
    variant="outlined"
  >
    Rename
  </Button>
  <Popover
    aria-labelledby="popover-form-1-title"
    id="popover-form-1"
    role="dialog"
  >
    <div class="ui-layout-column ui-gap-small">
      <p class="ui-h6" id="popover-form-1-title">Rename setlist</p>
      <Field for="popover-form-1-name" label="Name">
        <input
          id="popover-form-1-name"
          name="name"
          :value.attr="'Friday at The Low End'"
        />
      </Field>
      <div class="ui-layout-row ui-align-end ui-gap-small">
        <Button
          command="hide-popover"
          commandfor="popover-form-1"
          variant="transparent"
        >
          Cancel
        </Button>
        <Button
          command="hide-popover"
          commandfor="popover-form-1"
          variant="filled"
        >
          Save
        </Button>
      </div>
    </div>
  </Popover>
</template>
