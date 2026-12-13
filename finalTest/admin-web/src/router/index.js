import { createRouter, createWebHashHistory } from 'vue-router'
import { TOKEN } from '../api'

const routes = [
  {
    path: '/login',
    component: () => import('../views/Login.vue'),
    meta: { public: true }
  },
  {
    path: '/',
    component: () => import('../views/Layout.vue'),
    redirect: '/feiwu',
    children: [
      { path: 'feiwu', component: () => import('../views/FeiwuList.vue') },
      { path: 'category', component: () => import('../views/CategoryList.vue') }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/feiwu' }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to) => {
  if (!to.meta.public && !TOKEN.get()) {
    return { path: '/login' }
  }
  return true
})

export default router
