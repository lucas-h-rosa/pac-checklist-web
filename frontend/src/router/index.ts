import { createRouter, createWebHistory } from 'vue-router';
import HomePage from '../pages/HomePage.vue';
import ItemsPage from '../pages/ItemsPage.vue';
import ChecklistFormPage from '../pages/ChecklistFormPage.vue';
import AvailableChecklistsPage from '../pages/AvailableChecklistsPage.vue';
import ChecklistDetailPage from '../pages/ChecklistDetailPage.vue';

/**
 * Rotas da aplicação.
 *
 * `createWebHistory` (history mode) gera URLs limpas, sem '#'. Isso exige que o
 * servidor devolva o index.html para qualquer caminho — daí o `try_files` no
 * nginx.conf do Docker; a Vercel faz esse fallback automaticamente para SPAs.
 *
 * Como no backend, `/checklists/new` vem antes de `/checklists/:id` para que
 * "new" não seja interpretado como um id.
 *
 * As páginas são importadas de forma estática (sem lazy loading): a aplicação
 * tem cinco telas e o bundle final é pequeno, então dividir em chunks só
 * adicionaria requisições sem ganho perceptível.
 */
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    { path: '/items', name: 'items', component: ItemsPage },
    { path: '/checklists', name: 'checklists-available', component: AvailableChecklistsPage },
    { path: '/checklists/new', name: 'checklist-new', component: ChecklistFormPage },
    { path: '/checklists/:id', name: 'checklist-detail', component: ChecklistDetailPage },
  ],
});
