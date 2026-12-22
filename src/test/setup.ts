import { vi } from 'vitest'

// jsdom has no layout, so it doesn't implement scrolling. The router scrolls on navigation.
// (Some test files run in plain Node, where there is no window at all.)
if (typeof window !== 'undefined') {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
}
