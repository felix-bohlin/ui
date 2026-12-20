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
        { 'ui-border-top': borderTop, 'ui-inset': inset },
        color && `ui-${color}`,
        $attrs.class,
      ]),
    }"
  >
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
      <span v-if="$slots.start" class="ui-start"
        ><slot name="start"></slot></span
      >{{ " " }}{{ " "
      }}<span v-if="hasLabel() || hasDescription()" class="ui-text"
        ><span v-if="hasLabel()">{{ label }}<slot name="label"></slot></span
        >{{ " "
        }}<span v-if="hasDescription()"
          >{{ description }}<slot name="description"></slot></span
        >{{ " " }}<slot></slot
      ></span>
      <slot v-else></slot>{{ " " }}{{ " "
      }}<span v-if="$slots.end" class="ui-end"><slot name="end"></slot></span
      >{{ " " }}{{ " "
      }}<span
        v-if="$slots['icon-checked']"
        aria-hidden="true"
        class="ui-icon-checked"
        ><slot name="icon-checked"></slot
      ></span>
    </component>
    <template v-else
      ><component
        :is="Tag"
        v-if="Tag"
        v-bind="{
          ...(hasControl ? {} : tagAttrs(Tag, disabled, href)),
          ...defined(restOnItem ? {} : attrs),
          ...classAttrs([hasControl && `ui-${choice}`]),
        }"
      >
        <div v-if="$slots.start" class="ui-start">
          <slot name="start"></slot>
        </div>
        {{ " " }}
        <div v-if="hasLabel() || hasDescription()" class="ui-text">
          <p v-if="hasLabel()">
            {{ label }}{{ " " }}<slot name="label"></slot>
          </p>
          <p v-if="hasDescription()">
            {{ description }}{{ " " }}<slot name="description"></slot>
          </p>
          <slot></slot>
        </div>
        <slot v-else></slot>{{ " " }}
        <div v-if="$slots.end" class="ui-end">
          <slot name="end"></slot>
        </div>
        {{ " "
        }}<span
          v-if="$slots['icon-checked']"
          aria-hidden="true"
          class="ui-icon-checked"
          ><slot name="icon-checked"></slot
        ></span>
      </component>
      <template v-else>
        <div v-if="$slots.start" class="ui-start">
          <slot name="start"></slot>
        </div>
        <div v-if="hasLabel() || hasDescription()" class="ui-text">
          <p v-if="hasLabel()">
            {{ label }}{{ " " }}<slot name="label"></slot>
          </p>
          <p v-if="hasDescription()">
            {{ description }}{{ " " }}<slot name="description"></slot>
          </p>
          <slot></slot>
        </div>
        <slot v-else></slot>
        <div v-if="$slots.end" class="ui-end">
          <slot name="end"></slot>
        </div>
        <span
          v-if="$slots['icon-checked']"
          aria-hidden="true"
          class="ui-icon-checked"
        >
          <slot name="icon-checked"></slot>
        </span> </template></template
    ><TrimmedSlot :nodes="$slots.submenu?.()" />
  </li>
</template>
