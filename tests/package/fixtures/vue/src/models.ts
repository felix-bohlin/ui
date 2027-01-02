import {
  Checkbox,
  Radio,
  Rating,
  Switch,
  Tabs,
  ToggleButton,
  ToggleGroup,
} from "opui-css/vue"

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false

const exactly =
  <Expected>() =>
  <Actual>(
    _value: Actual,
    ..._equal: Equal<Actual, Expected> extends true ? [] : [never]
  ) => {}

declare const agreed: boolean
declare const channels: ("email" | "sms")[]
declare const plan: "basic" | "pro"
declare const score: number
declare const views: string[]

export function models() {
  Checkbox({
    modelValue: agreed,
    "onUpdate:modelValue": (value) => exactly<boolean>()(value),
  })
  Checkbox({
    modelValue: channels,
    "onUpdate:modelValue": (value) => exactly<("email" | "sms")[]>()(value),
    value: "sms",
  })
  // @ts-expect-error
  Checkbox({ modelValue: channels, value: "push" })
  Radio({
    modelValue: plan,
    "onUpdate:modelValue": (value) => exactly<"basic" | "pro">()(value),
    value: "pro",
  })
  // @ts-expect-error
  Radio({ modelValue: plan, value: "gold" })
  Radio({ value: 2 })
  Rating({
    label: "Score",
    modelValue: score,
    "onUpdate:modelValue": (value) => exactly<number>()(value),
  })
  Switch({
    modelValue: channels,
    "onUpdate:modelValue": (value) => exactly<("email" | "sms")[]>()(value),
    value: "email",
  })
  Tabs({
    modelValue: plan,
    "onUpdate:modelValue": (value) => exactly<"basic" | "pro">()(value),
  })
  ToggleButton({
    modelValue: agreed,
    "onUpdate:modelValue": (value) => exactly<boolean>()(value),
  })
  ToggleGroup({
    modelValue: plan,
    "onUpdate:modelValue": (value) => exactly<"basic" | "pro">()(value),
  })
  ToggleGroup({
    modelValue: views,
    multiple: true,
    "onUpdate:modelValue": (value) => exactly<string[]>()(value),
  })
  // @ts-expect-error
  ToggleGroup({ modelValue: views })
}
