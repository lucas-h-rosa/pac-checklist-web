<script setup lang="ts">
import { ref } from 'vue';

const emit = defineEmits<{ submit: [description: string] }>();

const description = ref('');

function handleSubmit(): void {
  const trimmed = description.value.trim();
  if (!trimmed) {
    return;
  }
  emit('submit', trimmed);
  description.value = '';
}
</script>

<template>
  <form class="flex gap-2" @submit.prevent="handleSubmit">
    <input
      v-model="description"
      type="text"
      placeholder="Descrição do item"
      class="flex-1 rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
    />
    <button
      type="submit"
      class="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
    >
      Adicionar
    </button>
  </form>
</template>
