import { createApp } from 'vue';
import { createPinia } from 'pinia';
import './style.css';
import App from './App.vue';
import { router } from './router';

/**
 * Bootstrap da aplicação Vue.
 *
 * Pinia e Vue Router são registrados antes do mount para que já estejam
 * disponíveis quando o primeiro componente for criado (uma página que usa store
 * no onMounted depende disso).
 */
const app = createApp(App);

app.use(createPinia());
app.use(router);

app.mount('#app');
