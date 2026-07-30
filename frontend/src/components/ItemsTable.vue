<script setup lang="ts">
/**
 * Tabela de itens cadastrados.
 *
 * Recebe a lista já pronta por prop — não busca dados. Quem cuida de
 * carregamento, erro e estado vazio é a página; aqui só é feita a exibição.
 */
import type { Item } from '../types/item';

defineProps<{ items: Item[] }>();

/**
 * Formata a data ISO vinda da API para o padrão brasileiro.
 *
 * A conversão fica no componente que exibe (e não no service) para manter os
 * tipos idênticos ao JSON da API; a formatação é uma preocupação de
 * apresentação. Sem hora/minuto a listagem perderia a ordem de cadastros feitos
 * no mesmo dia.
 */
function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
</script>

<template>
  <div class="overflow-hidden rounded-[10px] border border-border">
    <div class="flex border-b border-border bg-surface px-4 py-2.5 text-[12.5px] font-semibold text-muted">
      <div class="flex-1">Descrição</div>
      <div class="w-[170px]">Criado em</div>
    </div>
    <div
      v-for="item in items"
      :key="item.id"
      class="flex border-b border-divider px-4 py-3 text-sm hover:bg-surface"
    >
      <div class="flex-1 text-ink">{{ item.description }}</div>
      <div class="w-[170px] text-muted">{{ formatDate(item.created_at) }}</div>
    </div>
  </div>
</template>
