<script setup lang="ts">
import { computed } from 'vue';
import type { ChecklistSummary } from '../types/checklist';

const props = defineProps<{ checklist: ChecklistSummary }>();

const itemWord = computed(() => (props.checklist.item_count === 1 ? 'item' : 'itens'));
const preview = computed(
  () => props.checklist.description || `${props.checklist.item_count} ${itemWord.value} neste checklist.`,
);
const itemCountLabel = computed(() => `${props.checklist.item_count} ${itemWord.value}`);
</script>

<template>
  <RouterLink
    :to="`/checklists/${checklist.id}`"
    class="flex flex-col gap-2.5 rounded-[10px] border border-border p-5 transition hover:border-border-strong hover:shadow-[0_4px_16px_rgba(26,26,26,0.07)]"
  >
    <div class="text-base font-semibold text-ink">{{ checklist.name }}</div>
    <div class="min-h-[38px] text-[13.5px] leading-snug text-muted">{{ preview }}</div>
    <div class="border-t border-divider pt-1.5 text-[12.5px] text-muted">{{ itemCountLabel }}</div>
  </RouterLink>
</template>
