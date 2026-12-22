import { createRouter, createWebHistory, type RouterHistory, type RouteRecordRaw } from 'vue-router'
import RosterPage from '@/pages/RosterPage.vue'

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'roster', component: RosterPage },
  {
    // Ids are numbers; anything else falls through to "page not found".
    path: '/fighters/:id(\\d+)',
    name: 'fighter',
    component: () => import('@/pages/FighterPage.vue'),
    props: (route) => ({ id: Number(route.params.id) }),
  },
  { path: '/squad', name: 'squad', component: () => import('@/pages/SquadPage.vue') },
  // Lazy-loaded: rarely seen, so it stays out of the main bundle.
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/pages/NotFoundPage.vue') },
]

export function createAppRouter(history: RouterHistory = createWebHistory(import.meta.env.BASE_URL)) {
  return createRouter({
    history,
    routes,
    scrollBehavior(to, from, savedPosition) {
      if (savedPosition) return savedPosition // Back and Forward return to where the user was
      if (to.path !== from.path) return { top: 0 } // a new page starts at the top
      return false // same page with a new query (search, filter): stay put
    },
  })
}
