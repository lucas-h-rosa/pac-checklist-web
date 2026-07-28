<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useChecklistsStore } from '../stores/checklists';
import type { ExecutionResult } from '../types/checklist';

const route = useRoute();
const store = useChecklistsStore();

onMounted(() => {
  const id = Number(route.params.id);
  void store.loadById(id);
});

async function handleSetResult(itemId: number, result: ExecutionResult): Promise<void> {
  const id = Number(route.params.id);
  await store.setItemResult(id, itemId, result);
}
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
      <p v-if="store.executionError" class="mb-2 text-sm text-red-600">{{ store.executionError }}</p>

      <ul v-if="store.selectedChecklist.status === 'READY'" class="space-y-2">
        <li
          v-for="item in store.selectedChecklist.items"
          :key="item.id"
          class="flex items-center justify-between gap-4 rounded border border-gray-100 px-3 py-2 text-sm"
        >
          <span class="text-gray-800">{{ item.description }}</span>
          <div class="flex shrink-0 gap-2">
            <button
              type="button"
              class="rounded px-2 py-1 text-xs font-medium transition"
              :class="
                item.result === 'CONFORME'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              "
              @click="handleSetResult(item.id, 'CONFORME')"
            >
              Conforme
            </button>
            <button
              type="button"
              class="rounded px-2 py-1 text-xs font-medium transition"
              :class="
                item.result === 'NAO_CONFORME'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              "
              @click="handleSetResult(item.id, 'NAO_CONFORME')"
            >
              Não conforme
            </button>
          </div>
        </li>
      </ul>
      <ul v-else class="list-disc space-y-1 pl-5 text-sm text-gray-800">
        <li v-for="item in store.selectedChecklist.items" :key="item.id">{{ item.description }}</li>
      </ul>
    </template>
  </main>
</template>
