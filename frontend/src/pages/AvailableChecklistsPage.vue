<script setup lang="ts">
/**
 * Tela "Checklists disponíveis": mostra somente os checklists com status Pronto.
 *
 * O filtro é feito pelo backend (endpoint /checklists/available), não aqui — um
 * filtro no frontend traria os rascunhos pela rede e dependeria do cliente para
 * não exibi-los.
 */
import { onMounted } from 'vue';
import { useChecklistsStore } from '../stores/checklists';
import ChecklistCard from '../components/ChecklistCard.vue';

const store = useChecklistsStore();

onMounted(() => {
  void store.loadAvailable();
});
</script>

<template>
  <div>
    <h1 class="mb-6 text-[22px] font-bold text-ink">Checklists disponíveis</h1>

    <div
      v-if="store.availableError"
      class="rounded-lg border border-[rgba(234,73,46,0.25)] bg-[rgba(234,73,46,0.08)] px-4 py-3.5 text-[13.5px] text-danger"
    >
      Não foi possível carregar os checklists disponíveis.
    </div>

    <div v-else-if="store.availableLoading" class="grid gap-4" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))">
      <div class="h-[120px] rounded-[10px] bg-skeleton"></div>
      <div class="h-[120px] rounded-[10px] bg-skeleton"></div>
    </div>

    <div
      v-else-if="store.availableChecklists.length === 0"
      class="rounded-[10px] border border-dashed border-border px-4 py-12 text-center text-sm text-muted"
    >
      Nenhum checklist pronto no momento.
    </div>

    <div v-else class="grid gap-4" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))">
      <ChecklistCard
        v-for="checklist in store.availableChecklists"
        :key="checklist.id"
        :checklist="checklist"
      />
    </div>
  </div>
</template>
