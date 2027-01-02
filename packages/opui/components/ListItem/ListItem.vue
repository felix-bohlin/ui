<script setup lang="ts">
import { computed } from "vue"
import { useRestAttrs } from "../vue"
import { TrimmedSlot } from "../whitespace.vue"
import { disabledLink, tagAttrs } from "../tag"
import { defined } from "../attrs"
import { classAttrs } from "../cx"
import type { Props, Slots } from "./types.vue-props"

const {
  as,
  borderBottom,
  borderTop,
  choice,
  color,
  description,
  disabled,
  for: htmlFor,
  href,
  inset,
  label,
} = defineProps<Props>()
const slots = defineSlots<Slots>()

defineOptions({
  inheritAttrs: false,
})

const attrs = useRestAttrs()

const hasControl = computed(
  () => choice === "checkbox" || choice === "radio" || choice === "switch",
)

const Tag = computed(() =>
  hasControl.value
    ? "label"
    : disabledLink(as, disabled)
      ? "a"
      : (as ?? (href ? "a" : undefined)),
)

const phrasing = computed(() => Tag.value === "label" || Tag.value === "button")

const restOnItem = computed(() => hasControl.value || !Tag.value)

const hasLabel = () => !!label || slots.label

const hasDescription = () => !!description || slots.description
</script>

<template>
  <li
    v-bind="{
      ...(restOnItem ? attrs : {}),
      ...classAttrs([
        {
          'ui-border-bottom': borderBottom,
          'ui-border-top': borderTop,
          'ui-inset': inset,
        },
        color && `ui-${color}`,
        $attrs.class,
      ]),
    }"
  >
    <div v-if="$slots['start-actions']" class="ui-actions">
      <slot name="start-actions" />
    </div>
    <component
      :is="Tag"
      v-if="phrasing"
      :for="hasControl ? htmlFor : undefined"
      v-bind="{
        ...(hasControl ? {} : tagAttrs(Tag, disabled, href)),
        ...defined(restOnItem ? {} : attrs),
        ...classAttrs([hasControl && `ui-${choice}`]),
      }"
    >
      <span v-if="$slots.start" class="ui-start"><slot name="start" /></span
      >{{ " "
      }}<span v-if="hasLabel() || hasDescription()" class="ui-text"
        ><span v-if="hasLabel()">{{ label }}<slot name="label" /></span>{{ " "
        }}<span v-if="hasDescription()"
          >{{ description }}<slot name="description" /></span
        >{{ " " }}<slot
      /></span>
      <slot v-else />{{ " "
      }}<span v-if="$slots.end" class="ui-end"><slot name="end" /></span>{{ " "
      }}<span
        v-if="$slots['icon-checked']"
        aria-hidden="true"
        class="ui-icon-checked"
        ><slot name="icon-checked"
      /></span>
    </component>
    <template v-else>
      <component
        :is="Tag"
        v-if="Tag"
        v-bind="{
          ...tagAttrs(Tag, disabled, href),
          ...defined(restOnItem ? {} : attrs),
        }"
      >
        <div v-if="$slots.start" class="ui-start">
          <slot name="start" />
        </div>
        {{ " " }}
        <div v-if="hasLabel() || hasDescription()" class="ui-text">
          <p v-if="hasLabel()">{{ label }}{{ " " }}<slot name="label" /></p>
          <p v-if="hasDescription()">
            {{ description }}{{ " " }}<slot name="description" />
          </p>
          <slot />
        </div>
        <slot v-else />{{ " " }}
        <div v-if="$slots.end" class="ui-end">
          <slot name="end" />
        </div>
        {{ " "
        }}<span
          v-if="$slots['icon-checked']"
          aria-hidden="true"
          class="ui-icon-checked"
          ><slot name="icon-checked"
        /></span>
      </component>
      <template v-else>
        <div v-if="$slots.start" class="ui-start">
          <slot name="start" />
        </div>
        {{ " " }}
        <div v-if="hasLabel() || hasDescription()" class="ui-text">
          <p v-if="hasLabel()">{{ label }}{{ " " }}<slot name="label" /></p>
          <p v-if="hasDescription()">
            {{ description }}{{ " " }}<slot name="description" />
          </p>
          <slot />
        </div>
        <slot v-else />{{ " " }}
        <div v-if="$slots.end" class="ui-end">
          <slot name="end" />
        </div>
        {{ " "
        }}<span
          v-if="$slots['icon-checked']"
          aria-hidden="true"
          class="ui-icon-checked"
          ><slot name="icon-checked"
        /></span>
      </template>
    </template>
    <div v-if="$slots.actions" class="ui-actions">
      <slot name="actions" />
    </div>
    <TrimmedSlot :nodes="$slots.submenu?.()" />
  </li>
</template>
