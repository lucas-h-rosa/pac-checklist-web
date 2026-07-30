<script setup lang="ts">
/**
 * Formulário de cadastro de item.
 *
 * Componente de apresentação: mantém apenas o estado do próprio campo e emite a
 * descrição para o pai, que decide o que fazer (chamar a store, tratar erro).
 * Não conhece a API nem a store, então pode ser reaproveitado ou testado
 * isoladamente.
 */
import { ref, computed } from 'vue';

const emit = defineEmits<{ submit: [description: string] }>();

const description = ref('');
// Bloqueia o envio de descrição vazia ou só com espaços. É uma checagem de UX —
// o backend valida a mesma regra, já que o cliente nunca é fonte de verdade.
const isDisabled = computed(() => description.value.trim().length === 0);

function handleSubmit(): void {
  const trimmed = description.value.trim();
  if (!trimmed) {
    return;
  }
  emit('submit', trimmed);
  // Limpa o campo para o próximo cadastro, já que a lista abaixo dá o retorno
  // visual de que o item foi criado.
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
