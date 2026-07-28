<script setup lang="ts">
import type { Item } from '../types/item';

defineProps<{ items: Item[] }>();
</script>

<template>
  <table class="w-full border-collapse text-sm">
    <thead>
      <tr class="border-b border-gray-200 text-left text-gray-500">
        <th class="py-2 pr-4 font-medium">Descrição</th>
        <th class="py-2 font-medium">Criado em</th>
      </tr>
    </thead>
    <tbody>
      <tr v-if="items.length === 0">
        <td colspan="2" class="py-4 text-center text-gray-400">Nenhum item cadastrado.</td>
      </tr>
      <tr v-for="item in items" :key="item.id" class="border-b border-gray-100">
        <td class="py-2 pr-4 text-gray-800">{{ item.description }}</td>
        <td class="py-2 text-gray-500">{{ new Date(item.created_at).toLocaleString('pt-BR') }}</td>
      </tr>
    </tbody>
  </table>
</template>
