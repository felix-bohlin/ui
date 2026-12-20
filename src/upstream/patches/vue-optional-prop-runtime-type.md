I maintain opui-css (https://github.com/felix-bohlin/ui), a UI component library. Its Vue components type their optional props as `T | undefined`. That lets a wrapper component pass on a prop that may be `undefined` under `exactOptionalPropertyTypes` (#14366). But because of it, Vue checks none of these props at runtime: a value of the wrong type gives no warning in development.

### The problem

When the type of an optional prop includes `undefined`, the compiler gives the prop no runtime type:

```vue
<script setup lang="ts">
defineProps<{ size?: "small" | "large" | undefined }>()
</script>
```

This compiles to `size: { type: null, required: false }`. Without `| undefined`, it compiles to `type: String`. With `boolean | undefined`, the prop keeps `Boolean` but gets `skipCheck: true`. So a number passed to `size` gives no `Invalid prop` warning. `@vue/runtime-dom` types its element attributes the same way.

Try it in the [SFC Playground](https://play.vuejs.org/#eNqFjsFOxDAMRH9l5BMroa24VmkQ4gf4AF+ibXaJSJ0oTkHa0n9HaREgDnDy2JrxvIUecj6+zp56MnoqIVeor3NGdHIZmKoyWZYw5VQqHp9DHHEuaQLTsdvWlmZiYTkl0QoNV48Bd3CKWV4kvUmTTDq5GJvTdHuTbSFT/ZSjq96yAGZv6NuTgakNJnS2hX4Y6Za+uv8hH/05iH8qKatZNrj7/hsG72CKrlz8pudP+4jV3hz+JtXsxC77S6yr6bbDb9D1A+Jeew8=). `App.vue` passes a number to the `size` prop of `Child`. The console shows no warning, and the JS tab shows `type: null`. Remove `| undefined` from `Child.vue` and the warning appears.

### Cause

`inferRuntimeType` has no case for `TSUndefinedKeyword`, so `undefined` becomes `Unknown`. `resolveRuntimePropsFromType` then turns the whole union into `type: null`. When the union has `Boolean` or `Function`, it adds `skipCheck: true` instead.

### Fix

In the `TSPropertySignature` case, the compiler now leaves `undefined` out of an optional prop's union before it infers the runtime type. This is safe: `validateProp` skips the check for an optional prop whose value is `null` or `undefined`. So the check never sees `undefined`, and the types of the other members are enough.

Only optional props change:

- A required prop typed `foo: string | undefined` keeps `type: null`. A parent can still pass it `undefined`, and `type: String` would make that warn.
- A union whose only member is `undefined` doesn't change.
- An `undefined` that comes through a type alias (`type Size = "small" | undefined`, then `size?: Size`) doesn't change.

Before and after, for a checkbox in a component library:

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

Both tests fail without the change. All 572 `compiler-sfc` tests pass, and `tsc`, ESLint and Prettier are clean.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01VBY2R1EL7KCxMrBwoCbxS5
