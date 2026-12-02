import { createRouter, createWebHashHistory } from 'vue-router';
import { useQuestStore } from '@/entities/quest/store';

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: () => import('@/pages/MapPage.vue') },
    { path: '/zone/:id', component: () => import('@/pages/ZonePage.vue') },
    { path: '/final', component: () => import('@/pages/FinalPage.vue') },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

// Все зоны пройдены → финал; финал недоступен раньше времени.
router.beforeEach((to) => {
  const { allDone } = useQuestStore();
  if (allDone && to.path === '/') return '/final';
  if (!allDone && to.path === '/final') return '/';
});
