import {
  useCallback,
  useInsertionEffect,
  useRef,
  type ComponentProps,
  type ComponentType,
  type Ref,
  type RefCallback,
} from "react"

const assign = <T extends HTMLElement>(
  ref: Ref<T> | undefined,
  element: T | null,
) => {
  if (typeof ref === "function") return ref(element)
  if (ref) ref.current = element
}

const attach = <T extends HTMLElement>(ref: Ref<T> | undefined, element: T) => {
  const cleanup = assign(ref, element)
  return () => {
    if (typeof cleanup === "function") cleanup()
    else assign(ref, null)
  }
}

export const useHandler = <A extends unknown[], R>(
  handler: (...args: A) => R,
) => {
  const latest = useRef(handler)
  useInsertionEffect(() => {
    latest.current = handler
  })
  return useCallback((...args: A) => latest.current(...args), [])
}

export const useListener = <
  E extends Event,
  T extends HTMLElement = HTMLElement,
>(
  ref: Ref<T> | undefined,
  type: string,
  listener: ((event: E) => void) | undefined,
): RefCallback<T> => {
  const handle = useHandler((event: Event) => listener?.(event as E))
  return useCallback(
    (element: T) => {
      const detach = attach(ref, element)
      element.addEventListener(type, handle)
      return () => {
        element.removeEventListener(type, handle)
        detach()
      }
    },
    [handle, ref, type],
  )
}

export const useHydrated = <T extends HTMLElement = HTMLElement>(
  ref: RefCallback<T>,
): RefCallback<T> =>
  useCallback(
    (element: T) => {
      const cleanup = ref(element)
      element.removeAttribute("data-hydrating")
      return cleanup
    },
    [ref],
  )

export type LinkProps<Link extends ComponentType<any>> = 0 extends 1 &
  ComponentProps<Link>
  ? unknown
  : Omit<ComponentProps<Link>, keyof ComponentProps<"a">>
