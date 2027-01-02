function descriptorOf(object, property) {
  for (let proto = object; proto; proto = Object.getPrototypeOf(proto)) {
    const descriptor = Object.getOwnPropertyDescriptor(proto, property)
    if (descriptor) return descriptor
  }
}

export function watchProperty(control, property, update) {
  const key = Symbol.for(`opui-${property}-watch`)
  let watch = control[key]
  if (!watch) {
    const own = Object.getOwnPropertyDescriptor(control, property)
    const { get, set } = own ?? descriptorOf(control, property)
    const updates = new Set()
    const watched = {
      configurable: true,
      get() {
        return get.call(this)
      },
      set(next) {
        set.call(this, next)
        for (const each of updates) each()
      },
    }
    let restore
    if (own) {
      Object.defineProperty(control, property, { ...own, ...watched })
      restore = () => {
        if (
          Object.getOwnPropertyDescriptor(control, property)?.set ===
          watched.set
        )
          Object.defineProperty(control, property, own)
      }
    } else {
      const proto = Object.getPrototypeOf(control)
      function Watched() {}
      Watched.prototype = Object.create(proto, {
        constructor: { configurable: true, value: Watched, writable: true },
        [property]: watched,
      })
      Object.setPrototypeOf(control, Watched.prototype)
      restore = () => {
        if (Object.getPrototypeOf(control) === Watched.prototype)
          Object.setPrototypeOf(control, proto)
      }
    }
    watch = { restore, updates }
    control[key] = watch
  }
  watch.updates.add(update)
  return () => {
    watch.updates.delete(update)
    if (watch.updates.size) return
    watch.restore()
    delete control[key]
  }
}
