<script setup lang="ts">
/**
 * Tela de itens: cadastro + listagem.
 *
 * A página orquestra (store + componentes) e cuida dos estados da tela —
 * carregando, erro, vazio e lista. Formulário e tabela ficam em componentes
 * separados, sem saber da existência da store.
 */
import { onMounted } from 'vue';
import { useItemsStore } from '../stores/items';
import ItemForm from '../components/ItemForm.vue';
import ItemsTable from '../components/ItemsTable.vue';

const store = useItemsStore();

// `void` explicita que a promise não é aguardada de propósito: o onMounted é
// sincrono e a store já expõe o estado de loading para a tela reagir.
onMounted(() => {
  void store.load();
});

async function handleSubmit(description: string): Promise<void> {
  await store.add(description);
}
</script>

<template>
  <div>
    <h1 class="mb-6 text-[22px] font-bold text-ink">Itens de verificação</h1>

    <ItemForm @submit="handleSubmit" />
    <p v-if="store.formError" class="-mt-4 mb-6 text-sm text-danger">{{ store.formError }}</p>

    <div
      v-if="store.loadError"
      class="rounded-lg border border-[rgba(234,73,46,0.25)] bg-[rgba(234,73,46,0.08)] px-4 py-3.5 text-[13.5px] text-danger"
    >
      Não foi possível carregar os itens. Tente novamente em instantes.
    </div>

    <div v-else-if="store.loading" class="flex flex-col gap-2">
      <div class="h-11 rounded-lg bg-skeleton"></div>
      <div class="h-11 rounded-lg bg-skeleton"></div>
      <div class="h-11 rounded-lg bg-skeleton"></div>
    </div>

    <div
      v-else-if="store.items.length === 0"
      class="rounded-[10px] border border-dashed border-border px-4 py-12 text-center text-sm text-muted"
    >
      Nenhum item cadastrado ainda.
    </div>

    <ItemsTable v-else :items="store.items" />
  </div>
</template>
