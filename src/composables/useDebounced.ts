import { onScopeDispose, readonly, shallowRef, watch, type Ref } from 'vue'

/** A copy of a value that only catches up once the value has stopped changing for `ms`. */
export function useDebounced<T>(source: () => T, ms: number): Readonly<Ref<T>> {
  const value = shallowRef(source())
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(source, (next) => {
    clearTimeout(timer)
    timer = setTimeout(() => (value.value = next), ms)
  })
  onScopeDispose(() => clearTimeout(timer))
  return readonly(value) as Readonly<Ref<T>>
}
