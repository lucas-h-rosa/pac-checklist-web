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
  <div>
    <h1 class="mb-6 text-[22px] font-bold text-ink">Novo checklist</h1>

    <p
      v-if="successMessage"
      class="mb-5 rounded-lg border border-[rgba(59,109,17,0.28)] bg-[rgba(59,109,17,0.1)] px-4 py-3 text-[13.5px] text-success"
    >
      {{ successMessage }}
    </p>
    <p
      v-if="checklistsStore.error"
      class="mb-5 rounded-lg border border-[rgba(234,73,46,0.25)] bg-[rgba(234,73,46,0.08)] px-4 py-3 text-[13.5px] text-danger"
    >
      {{ checklistsStore.error }}
    </p>
    <p v-if="itemsStore.loading" class="mb-5 text-sm text-muted">Carregando itens...</p>

    <ChecklistForm ref="formRef" :items="itemsStore.items" @submit="handleSubmit" />
  </div>
</template>
