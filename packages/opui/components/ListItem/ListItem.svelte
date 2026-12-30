<script lang="ts">
  import { content } from "../content.svelte"
  import { tagAttrs } from "../tag"
  import { defined } from "../attrs"
  import { classAttrs } from "../cx"
  import type { Props } from "./types.svelte"
  import type { SvelteHTMLElements } from "svelte/elements"

  let {
    as,
    borderBottom,
    borderTop,
    choice,
    class: className,
    color,
    disabled,
    for: htmlFor,
    href,
    inset,

    // Snippets
    children,
    actions,
    description,
    end,
    iconChecked,
    label,
    start,
    startActions,
    submenu,
    ...rest
  }: Props = $props()

  const hasControl = $derived(
    choice === "checkbox" || choice === "radio" || choice === "switch",
  )
  const Tag = $derived(hasControl ? "label" : (as ?? (href ? "a" : undefined)))
  const phrasing = $derived(Tag === "label" || Tag === "button")
  const restOnItem = $derived(hasControl || !Tag)
  const hasLabel = $derived(!!label)
  const hasDescription = $derived(!!description)
</script>

<li
  {...classAttrs([
    {
      "ui-border-bottom": borderBottom,
      "ui-border-top": borderTop,
      "ui-inset": inset,
    },
    color && `ui-${color}`,
    className,
  ])}
  {...restOnItem ? (rest as SvelteHTMLElements["li"]) : {}}
>
  {#if startActions}
    <div class="ui-actions">
      {@render startActions()}
    </div>
  {/if}
  {#if phrasing}
    <svelte:element
      this={Tag}
      {...classAttrs([hasControl && `ui-${choice}`])}
      for={hasControl ? htmlFor : undefined}
      {...hasControl ? {} : tagAttrs(Tag, disabled, href)}
      {...defined(restOnItem ? {} : (rest as object))}
    >
      {#if start}
        <span class="ui-start">
          {@render start()}
        </span>
      {/if}
      {#if hasLabel || hasDescription}
        <span class="ui-text">
          {#if hasLabel}
            <span>
              {@render content(label)}
            </span>
          {/if}
          {#if hasDescription}
            <span>
              {@render content(description)}
            </span>
          {/if}
          {@render children?.()}
        </span>
      {:else}
        {@render children?.()}
      {/if}
      {#if end}
        <span class="ui-end">
          {@render end()}
        </span>
      {/if}
      {#if iconChecked}
        <span aria-hidden="true" class="ui-icon-checked">
          {@render iconChecked()}
        </span>
      {/if}
    </svelte:element>
  {:else}
    {#if Tag}
      <svelte:element
        this={Tag}
        {...tagAttrs(Tag, disabled, href)}
        {...defined(restOnItem ? {} : (rest as object))}
      >
        {#if start}
          <div class="ui-start">
            {@render start()}
          </div>
        {/if}
        {#if hasLabel || hasDescription}
          <div class="ui-text">
            {#if hasLabel}
              <p>
                {@render content(label)}
              </p>
            {/if}
            {#if hasDescription}
              <p>
                {@render content(description)}
              </p>
            {/if}
            {@render children?.()}
          </div>
        {:else}
          {@render children?.()}
        {/if}
        {#if end}
          <div class="ui-end">
            {@render end()}
          </div>
        {/if}
        {#if iconChecked}
          <span aria-hidden="true" class="ui-icon-checked">
            {@render iconChecked()}
          </span>
        {/if}
      </svelte:element>
    {:else}
      {#if start}
        <div class="ui-start">
          {@render start()}
        </div>
      {/if}
      {#if hasLabel || hasDescription}
        <div class="ui-text">
          {#if hasLabel}
            <p>
              {@render content(label)}
            </p>
          {/if}
          {#if hasDescription}
            <p>
              {@render content(description)}
            </p>
          {/if}
          {@render children?.()}
        </div>
      {:else}
        {@render children?.()}
      {/if}
      {#if end}
        <div class="ui-end">
          {@render end()}
        </div>
      {/if}
      {#if iconChecked}
        <span aria-hidden="true" class="ui-icon-checked">
          {@render iconChecked()}
        </span>
      {/if}
    {/if}
  {/if}
  {#if actions}
    <div class="ui-actions">
      {@render actions()}
    </div>
  {/if}
  {@render submenu?.()}
</li>
