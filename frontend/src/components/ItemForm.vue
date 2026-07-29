<script setup lang="ts">
import { ref, computed } from 'vue';

const emit = defineEmits<{ submit: [description: string] }>();

const description = ref('');
const isDisabled = computed(() => description.value.trim().length === 0);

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
  <form class="mb-6 rounded-[10px] border border-border p-5" @submit.prevent="handleSubmit">
    <label for="item-desc" class="mb-2 block text-[13px] font-semibold text-ink">Descrição do item</label>
    <div class="flex flex-wrap gap-2.5">
      <input
        id="item-desc"
        v-model="description"
        type="text"
        placeholder="Ex.: Verificar temperatura da câmara fria"
        class="min-w-[220px] flex-1 rounded-[7px] border border-border-strong px-3 py-2.5 text-sm text-ink outline-none focus:border-primary focus:shadow-[0_0_0_3px_rgba(157,99,21,0.13)]"
      />
      <button
        type="submit"
        :disabled="isDisabled"
        class="rounded-[7px] px-5 py-2.5 text-sm font-semibold"
        :class="
          isDisabled
            ? 'cursor-not-allowed bg-disabled text-disabled-text'
            : 'cursor-pointer bg-primary text-white hover:bg-primary-hover'
        "
      >
        Salvar
      </button>
    </div>
  </form>
</template>
