import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../pages/HomeView.vue';
import ItemsPage from '../pages/ItemsPage.vue';
import ChecklistFormPage from '../pages/ChecklistFormPage.vue';
import AvailableChecklistsPage from '../pages/AvailableChecklistsPage.vue';
import ChecklistDetailPage from '../pages/ChecklistDetailPage.vue';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/items', name: 'items', component: ItemsPage },
    { path: '/checklists', name: 'checklists-available', component: AvailableChecklistsPage },
    { path: '/checklists/new', name: 'checklist-new', component: ChecklistFormPage },
    { path: '/checklists/:id', name: 'checklist-detail', component: ChecklistDetailPage },
  ],
});
