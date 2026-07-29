<script setup lang="ts">
import type { Item } from '../types/item';

defineProps<{ items: Item[] }>();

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
