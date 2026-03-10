import { createApp } from 'vue'
import './style.scss'
import App from './App.vue'
import {
    createRouter,
    createWebHistory,
    type RouteRecordRaw,
} from 'vue-router';

export enum Routes {
  HOME = '/',
  LOGIN = '/login',
  USER = '/user',
}

const routes: Array<RouteRecordRaw> = [
  {
    path: Routes.LOGIN,
    name: 'Login',
    component: () => import('./views/Login.vue'),
  },
  {
    path: `${Routes.USER}/:id`,
    name: 'User',
    component: () => import('./views/User.vue'),
  },
];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
});

createApp(App).use(router).mount('#app')
