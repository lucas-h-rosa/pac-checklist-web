<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useChecklistsStore } from '../stores/checklists';

const route = useRoute();
const store = useChecklistsStore();

onMounted(() => {
  const id = Number(route.params.id);
  void store.loadById(id);
});
</script>

<template>
  <main class="mx-auto max-w-2xl px-4 py-8">
    <RouterLink to="/checklists" class="mb-4 inline-block text-sm text-blue-600 hover:underline">
      ← Voltar para checklists disponíveis
    </RouterLink>

    <p v-if="store.detailLoading" class="text-sm text-gray-500">Carregando...</p>
    <p v-else-if="store.detailError" class="text-sm text-red-600">{{ store.detailError }}</p>

    <template v-else-if="store.selectedChecklist">
      <h1 class="mb-1 text-xl font-semibold text-gray-800">{{ store.selectedChecklist.name }}</h1>
      <span
        class="mb-4 inline-block rounded-full px-2 py-0.5 text-xs font-medium"
        :class="
          store.selectedChecklist.status === 'READY'
            ? 'bg-green-100 text-green-700'
            : 'bg-gray-100 text-gray-600'
        "
      >
        {{ store.selectedChecklist.status === 'READY' ? 'Pronto' : 'Rascunho' }}
      </span>
      <p v-if="store.selectedChecklist.description" class="mb-4 text-sm text-gray-500">
        {{ store.selectedChecklist.description }}
      </p>

      <h2 class="mb-2 text-sm font-medium text-gray-700">Itens</h2>
      <ul class="list-disc space-y-1 pl-5 text-sm text-gray-800">
        <li v-for="item in store.selectedChecklist.items" :key="item.id">{{ item.description }}</li>
      </ul>
    </template>
  </main>
</template>
