<script setup lang="ts">
import { onMounted } from 'vue';
import { useItemsStore } from '../stores/items';
import ItemForm from '../components/ItemForm.vue';
import ItemsTable from '../components/ItemsTable.vue';

const store = useItemsStore();

onMounted(() => {
  void store.load();
});

async function handleSubmit(description: string): Promise<void> {
  await store.add(description);
}
</script>

<template>
  <main class="mx-auto max-w-2xl px-4 py-8">
    <h1 class="mb-6 text-xl font-semibold text-gray-800">Itens de verificação</h1>

    <ItemForm class="mb-4" @submit="handleSubmit" />

    <p v-if="store.error" class="mb-4 text-sm text-red-600">{{ store.error }}</p>
    <p v-if="store.loading" class="mb-4 text-sm text-gray-500">Carregando...</p>

    <ItemsTable :items="store.items" />
  </main>
</template>
