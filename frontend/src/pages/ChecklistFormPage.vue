<script setup lang="ts">
/**
 * Tela de criação de checklist.
 *
 * Usa duas stores: a de itens (para preencher a lista de seleção) e a de
 * checklists (para criar). A mensagem de sucesso é estado local da página, não
 * da store — só interessa a esta tela.
 */
import { onMounted, ref } from 'vue';
import { useItemsStore } from '../stores/items';
import { useChecklistsStore } from '../stores/checklists';
import ChecklistForm from '../components/ChecklistForm.vue';
import type { CreateChecklistPayload } from '../types/checklist';

const itemsStore = useItemsStore();
const checklistsStore = useChecklistsStore();
// Referência ao formulário para poder resetá-lo após um cadastro bem-sucedido.
const formRef = ref<InstanceType<typeof ChecklistForm> | null>(null);
const successMessage = ref<string | null>(null);

// Os itens são necessários para montar as checkboxes de seleção.
onMounted(() => {
  void itemsStore.load();
});

async function handleSubmit(payload: CreateChecklistPayload): Promise<void> {
  // Limpa a mensagem anterior: sem isso, um erro após um sucesso mostraria as
  // duas mensagens ao mesmo tempo.
  successMessage.value = null;
  const created = await checklistsStore.create(payload);
  // O reset só acontece em caso de sucesso — se falhar, o usuário não perde o
  // que digitou e pode corrigir e reenviar.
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
