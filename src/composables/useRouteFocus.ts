import { nextTick, onBeforeUnmount } from 'vue'
import { START_LOCATION, useRouter } from 'vue-router'

/**
 * After moving to another page, puts focus on the new page's <h1>, like a full page load would,
 * so keyboard and screen-reader users start reading at the right place.
 * Not on the first load, and not when only the query changes: typing in the search box updates
 * the URL and must keep focus in the box.
 */
export function useRouteFocus(container: () => HTMLElement | null) {
  const router = useRouter()
  const stop = router.afterEach((to, from, failure) => {
    if (failure || from === START_LOCATION || to.path === from.path) return
    void nextTick(() => {
      const main = container()
      const target = main?.querySelector<HTMLElement>('h1') ?? main
      if (!target) return
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
      target.focus({ preventScroll: true })
    })
  })
  onBeforeUnmount(stop)
}
