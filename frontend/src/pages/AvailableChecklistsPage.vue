<script setup lang="ts">
import { onMounted } from 'vue';
import { useChecklistsStore } from '../stores/checklists';
import ChecklistCard from '../components/ChecklistCard.vue';

const store = useChecklistsStore();

onMounted(() => {
  void store.loadAvailable();
});
</script>

<template>
  <main class="mx-auto max-w-4xl px-4 py-8">
    <h1 class="mb-6 text-xl font-semibold text-gray-800">Checklists disponíveis</h1>

    <p v-if="store.availableError" class="mb-4 text-sm text-red-600">{{ store.availableError }}</p>
    <p v-if="store.availableLoading" class="text-sm text-gray-500">Carregando...</p>
    <p v-else-if="store.availableChecklists.length === 0" class="text-sm text-gray-400">
      Nenhum checklist pronto no momento.
    </p>

    <div v-else class="grid gap-4 sm:grid-cols-2">
      <ChecklistCard
        v-for="checklist in store.availableChecklists"
        :key="checklist.id"
        :checklist="checklist"
      />
    </div>
  </main>
</template>
