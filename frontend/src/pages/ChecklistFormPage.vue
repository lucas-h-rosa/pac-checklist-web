<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useItemsStore } from '../stores/items';
import { useChecklistsStore } from '../stores/checklists';
import ChecklistForm from '../components/ChecklistForm.vue';
import type { CreateChecklistPayload } from '../types/checklist';

const itemsStore = useItemsStore();
const checklistsStore = useChecklistsStore();
const formRef = ref<InstanceType<typeof ChecklistForm> | null>(null);
const successMessage = ref<string | null>(null);

onMounted(() => {
  void itemsStore.load();
});

async function handleSubmit(payload: CreateChecklistPayload): Promise<void> {
  successMessage.value = null;
  const created = await checklistsStore.create(payload);
  if (created) {
    successMessage.value = `Checklist "${created.name}" criado com sucesso.`;
    formRef.value?.reset();
  }
}
</script>

<template>
  <main class="mx-auto max-w-2xl px-4 py-8">
    <h1 class="mb-6 text-xl font-semibold text-gray-800">Novo checklist</h1>

    <p v-if="successMessage" class="mb-4 text-sm text-green-600">{{ successMessage }}</p>
    <p v-if="checklistsStore.error" class="mb-4 text-sm text-red-600">{{ checklistsStore.error }}</p>
    <p v-if="itemsStore.loading" class="mb-4 text-sm text-gray-500">Carregando itens...</p>

    <ChecklistForm ref="formRef" :items="itemsStore.items" @submit="handleSubmit" />
  </main>
</template>
