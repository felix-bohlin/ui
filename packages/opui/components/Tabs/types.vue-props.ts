import type { IntrinsicElementAttributes } from "vue"
import type { DefaultSlots, ModelProps } from "../vue"
import type {
  Props as BaseProps,
  TabsItemProps as BaseTabsItemProps,
  TabsLabelProps as BaseTabsLabelProps,
  TabsPanelProps as BaseTabsPanelProps,
} from "./types"

export type TabsModel = string

export type Props = BaseProps & {
  role?: IntrinsicElementAttributes["div"]["role"]
}

export type PropsWithModel<
  Model extends TabsModel | undefined = TabsModel | undefined,
> = Props & ModelProps<Model>

export type TabsItemProps = BaseTabsItemProps & {
  id?: IntrinsicElementAttributes["input"]["id"]
  value?: IntrinsicElementAttributes["input"]["value"]
}

export type TabsLabelProps = BaseTabsLabelProps & {
  for?: IntrinsicElementAttributes["label"]["for"]
}

export type TabsPanelProps = BaseTabsPanelProps

export type Slots = DefaultSlots
