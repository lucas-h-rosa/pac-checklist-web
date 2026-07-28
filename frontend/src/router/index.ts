import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../pages/HomeView.vue';
import ItemsPage from '../pages/ItemsPage.vue';
import ChecklistFormPage from '../pages/ChecklistFormPage.vue';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/items', name: 'items', component: ItemsPage },
    { path: '/checklists/new', name: 'checklist-new', component: ChecklistFormPage },
  ],
});
