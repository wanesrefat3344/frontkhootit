import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import Home from './views/Home.vue'
const Editor = () => import('./views/Editor.vue')
const Host = () => import('./views/Host.vue')
const Play = () => import('./views/Play.vue')
import './style.css'
const router = createRouter({ history: createWebHistory(), routes: [
  { path: '/', component: Home }, { path: '/create', component: Editor },
  { path: '/host', component: Host }, { path: '/join', component: Play },
  { path: '/:x(.*)*', redirect: '/' }
] })
createApp(App).use(createPinia()).use(router).mount('#app')
