import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import type { Component } from 'vue'
import { createMemoryHistory } from 'vue-router'
import { i18n } from '@/i18n'
import { createAppRouter } from '@/router'

interface MountOptions {
  /** Where the router starts. */
  path?: string
  props?: Record<string, unknown>
}

/** Mounts a component with the app's real plugins: a fresh store, i18n and the router at `path`. */
export async function mountWithApp(component: Component, { path = '/', props }: MountOptions = {}) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createAppRouter(createMemoryHistory())
  await router.push(path)
  const wrapper = mount(component, { props, global: { plugins: [pinia, i18n, router] }, attachTo: document.body })
  return { wrapper, router, pinia }
}

/** Intl puts no-break spaces in French numbers; tests compare plain spaces. */
export const plainSpaces = (text: string) => text.replace(/[\u00a0\u202f]/g, ' ')
