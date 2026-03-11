import { createRouter, createWebHashHistory } from 'vue-router';
import { routes as autoRoutes, handleHotUpdate } from 'vue-router/auto-routes';
import LayoutDefault from '@/layouts/default.vue';

const router = createRouter({
    history: createWebHashHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: 'Home',
            component: LayoutDefault,
            meta: { title: '首页' },
            children: [...autoRoutes],
        },
    ],
    scrollBehavior() {
        return { top: 0, behavior: 'smooth' };
    },
});

router.beforeEach((to) => {
    if (to.meta.title) {
        document.title = `${to.meta.title} - ${import.meta.env.VITE_APP_NAME}`;
    }
    return true;
});

import.meta.hot && handleHotUpdate(router);

export { router };
