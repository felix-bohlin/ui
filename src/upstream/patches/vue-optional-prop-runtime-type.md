An optional prop whose type includes `undefined` gets no runtime type check:

```vue
<script setup lang="ts">
defineProps<{ size?: "small" | "large" | undefined }>()
</script>
```

compiles to `size: { type: null, required: false }`, where `size?: "small" | "large"` compiles to `type: String`. With `boolean | undefined` it keeps `Boolean` but adds `skipCheck: true`. So in development a number passed to `size` gets no `Invalid prop` warning.

Demo: [SFC Playground](https://play.vuejs.org/#eNqFjsFOxDAMRH9l5BMroa24VmkQ4gf4AF+ibXaJSJ0oTkHa0n9HaREgDnDy2JrxvIUecj6+zp56MnoqIVeor3NGdHIZmKoyWZYw5VQqHp9DHHEuaQLTsdvWlmZiYTkl0QoNV48Bd3CKWV4kvUmTTDq5GJvTdHuTbSFT/ZSjq96yAGZv6NuTgakNJnS2hX4Y6Za+uv8hH/05iH8qKatZNrj7/hsG72CKrlz8pudP+4jV3hz+JtXsxC77S6yr6bbDb9D1A+Jeew8=). `App.vue` passes a number to `Child`'s `size`. There's no warning in the console, and the JS tab shows `type: null`. Remove `| undefined` from `Child.vue` and the warning appears.

`foo?: T | undefined` is how optional props are written under `exactOptionalPropertyTypes`, so a wrapper can pass on a prop that may be `undefined` (#14366). `@vue/runtime-dom`'s element attribute types are written this way too. A component library that types its props like that loses the warning on every optional prop.

### Cause

`inferRuntimeType` has no case for `TSUndefinedKeyword`, so `undefined` falls through to `Unknown`. `resolveRuntimePropsFromType` then turns the whole union into `type: null`, or into `skipCheck: true` when `Boolean` or `Function` is present.

### Fix

In the `TSPropertySignature` case, `undefined` is left out of an optional prop's union before the runtime type is inferred. `validateProp` returns early for an optional prop whose value is `null` or `undefined`, so the check never sees `undefined` and the other members' types are enough.

Only optional props change. A required prop typed `foo: string | undefined` can still be passed `undefined` explicitly, so it keeps `type: null`. Giving it `type: String` would make it warn. A union whose only member is `undefined`, or whose `undefined` comes through an alias (`type Size = "small" | undefined`, then `size?: Size`), is unchanged.

Before and after, for a component library's checkbox:

```diff
-    label: { type: null, required: false },
-    size: { type: null, required: false },
-    indeterminate: { type: Boolean, required: false, skipCheck: true },
+    label: { type: String, required: false },
+    size: { type: String, required: false },
+    indeterminate: { type: Boolean, required: false },
```

### Tests

- `resolveType.spec.ts`: `optional prop with undefined in union type` covers string, boolean, literal and `null` unions, `@vue-ignore`, a lone `undefined`, and a required prop.
- `defineProps.spec.ts`: `w/ optional type that includes undefined` checks the generated `props`.

Both fail without the change. All 572 `compiler-sfc` tests pass, and `tsc`, ESLint and Prettier are clean.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01VBY2R1EL7KCxMrBwoCbxS5
