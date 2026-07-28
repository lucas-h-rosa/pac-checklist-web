<script setup lang="ts">
import { ref, computed } from 'vue';
import type { Item } from '../types/item';
import type { ChecklistStatus, CreateChecklistPayload } from '../types/checklist';

const props = defineProps<{ items: Item[] }>();
const emit = defineEmits<{ submit: [payload: CreateChecklistPayload] }>();

const name = ref('');
const description = ref('');
const status = ref<ChecklistStatus>('DRAFT');
const selectedItemIds = ref<number[]>([]);

const isValid = computed(() => name.value.trim().length > 0 && selectedItemIds.value.length > 0);

function toggleItem(id: number, checked: boolean): void {
  if (checked) {
    selectedItemIds.value.push(id);
  } else {
    selectedItemIds.value = selectedItemIds.value.filter((itemId) => itemId !== id);
  }
}

function handleSubmit(): void {
  if (!isValid.value) {
    return;
  }
  emit('submit', {
    name: name.value.trim(),
    description: description.value.trim() || undefined,
    status: status.value,
    itemIds: selectedItemIds.value,
  });
}

function reset(): void {
  name.value = '';
  description.value = '';
  status.value = 'DRAFT';
  selectedItemIds.value = [];
}

defineExpose({ reset });
</script>

<template>
  <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
    <div>
      <label class="mb-1 block text-sm font-medium text-gray-700" for="checklist-name">Nome</label>
      <input
        id="checklist-name"
        v-model="name"
        type="text"
        class="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
      />
    </div>

    <div>
      <label class="mb-1 block text-sm font-medium text-gray-700" for="checklist-description">
        Descrição (opcional)
      </label>
      <textarea
        id="checklist-description"
        v-model="description"
        rows="2"
        class="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
      ></textarea>
    </div>

    <div>
      <span class="mb-1 block text-sm font-medium text-gray-700">Status</span>
      <div class="flex gap-4">
        <label class="flex items-center gap-2 text-sm text-gray-700">
          <input v-model="status" type="radio" value="DRAFT" />
          Rascunho
        </label>
        <label class="flex items-center gap-2 text-sm text-gray-700">
          <input v-model="status" type="radio" value="READY" />
          Pronto
        </label>
      </div>
    </div>

    <div>
      <span class="mb-1 block text-sm font-medium text-gray-700">Itens</span>
      <p v-if="props.items.length === 0" class="text-sm text-gray-400">
        Nenhum item cadastrado. Cadastre itens antes de montar um checklist.
      </p>
      <div v-else class="flex flex-col gap-2">
        <label
          v-for="item in props.items"
          :key="item.id"
          class="flex items-center gap-2 text-sm text-gray-700"
        >
          <input
            type="checkbox"
            :checked="selectedItemIds.includes(item.id)"
            @change="toggleItem(item.id, ($event.target as HTMLInputElement).checked)"
          />
          {{ item.description }}
        </label>
      </div>
    </div>

    <button
      type="submit"
      :disabled="!isValid"
      class="self-start rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      Salvar checklist
    </button>
  </form>
</template>
