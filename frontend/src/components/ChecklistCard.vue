<script setup lang="ts">
import type { Checklist } from '../types/checklist';

defineProps<{ checklist: Checklist }>();
</script>

<template>
  <RouterLink
    :to="`/checklists/${checklist.id}`"
    class="block rounded border border-gray-200 p-4 shadow-sm transition hover:shadow-md"
  >
    <h2 class="mb-1 text-base font-semibold text-gray-800">{{ checklist.name }}</h2>
    <p v-if="checklist.description" class="mb-2 text-sm text-gray-500">{{ checklist.description }}</p>
    <span class="inline-block rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
      Pronto
    </span>
  </RouterLink>
</template>
