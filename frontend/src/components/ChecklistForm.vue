<script setup lang="ts">
/**
 * Formulário de criação de checklist: nome, descrição opcional, status e
 * seleção múltipla de itens.
 *
 * Recebe os itens disponíveis por prop e emite o payload pronto — a chamada à
 * API fica na página. Todo o estado do formulário é local, o que evita sujar a
 * store com dados de um rascunho que pode nem ser enviado.
 */
import { ref, computed } from 'vue';
import type { Item } from '../types/item';
import type { ChecklistStatus, CreateChecklistPayload } from '../types/checklist';

const props = defineProps<{ items: Item[] }>();
const emit = defineEmits<{ submit: [payload: CreateChecklistPayload] }>();

const name = ref('');
const description = ref('');
// Rascunho é o padrão: evita publicar um checklist na área de disponíveis sem a
// escolha consciente do usuário.
const status = ref<ChecklistStatus>('DRAFT');
const selectedItemIds = ref<number[]>([]);
// Referência ao textarea para ajustar a altura conforme o texto (autoGrow).
const descriptionRef = ref<HTMLTextAreaElement | null>(null);

// Mesmas duas regras que o backend exige: nome preenchido e ao menos um item.
// Serve para desabilitar o botão, dando o feedback antes do envio.
const isValid = computed(() => name.value.trim().length > 0 && selectedItemIds.value.length > 0);
const selectedCountLabel = computed(
  () => `${selectedItemIds.value.length} de ${props.items.length} selecionados`,
);

/**
 * Adiciona/remove um item da seleção.
 *
 * Guardamos apenas os ids (e não os itens inteiros) porque é exatamente o que a
 * API espera receber em `itemIds`.
 */
function toggleItem(id: number, checked: boolean): void {
  if (checked) {
    selectedItemIds.value.push(id);
  } else {
    selectedItemIds.value = selectedItemIds.value.filter((itemId) => itemId !== id);
  }
}

/**
 * Faz o textarea crescer conforme o conteúdo, em vez de exibir barra de rolagem.
 *
 * O `height = 'auto'` antes de ler o scrollHeight é necessário: sem isso o
 * scrollHeight ficaria preso à altura já definida e o campo nunca diminuiria ao
 * apagar texto. O Math.max preserva a altura mínima do layout.
 */
function autoGrow(): void {
  const el = descriptionRef.value;
  if (!el) {
    return;
  }
  el.style.height = 'auto';
  el.style.height = Math.max(80, el.scrollHeight) + 'px';
}

function handleSubmit(): void {
  if (!isValid.value) {
    return;
  }
  emit('submit', {
    name: name.value.trim(),
    // Descrição vazia é omitida (undefined) em vez de enviada como "": o campo é
    // opcional, e o backend normaliza a ausência para NULL.
    description: description.value.trim() || undefined,
    status: status.value,
    itemIds: selectedItemIds.value,
  });
}

/** Limpa o formulário, incluindo a altura manual do textarea. */
function reset(): void {
  name.value = '';
  description.value = '';
  status.value = 'DRAFT';
  selectedItemIds.value = [];
  if (descriptionRef.value) {
    descriptionRef.value.style.height = '';
  }
}

// Exposto para a página chamar após um cadastro bem-sucedido. O componente
// controla o próprio estado; o pai apenas sinaliza "deu certo, pode limpar".
defineExpose({ reset });
</script>

<template>
  <form
    class="grid items-start gap-8"
    style="grid-template-columns: repeat(auto-fit, minmax(320px, 1fr))"
    @submit.prevent="handleSubmit"
  >
    <div class="flex flex-col gap-5">
      <div>
        <label for="checklist-name" class="mb-2 block text-[13px] font-semibold text-ink">
          Nome <span class="text-danger">*</span>
        </label>
        <input
          id="checklist-name"
          v-model="name"
          type="text"
          placeholder="Ex.: Abertura da cozinha"
          class="w-full rounded-[7px] border border-border-strong px-3 py-2.5 text-sm text-ink outline-none focus:border-primary focus:shadow-[0_0_0_3px_rgba(157,99,21,0.13)]"
        />
      </div>

      <div>
        <label for="checklist-description" class="mb-2 block text-[13px] font-semibold text-ink">
          Descrição (opcional)
        </label>
        <textarea
          id="checklist-description"
          ref="descriptionRef"
          v-model="description"
          placeholder="Contexto ou observações sobre este checklist"
          class="h-20 w-full resize-none overflow-hidden rounded-[7px] border border-border-strong px-3 py-2.5 text-sm leading-snug text-ink outline-none focus:border-primary focus:shadow-[0_0_0_3px_rgba(157,99,21,0.13)]"
          @input="autoGrow"
        ></textarea>
      </div>

      <div>
        <div class="mb-2 text-[13px] font-semibold text-ink">Status</div>
        <div class="flex gap-2.5">
          <button
            type="button"
            class="rounded-full px-4 py-2 text-[13.5px] font-semibold"
            :class="
              status === 'DRAFT'
                ? 'border border-[rgba(175,121,8,0.5)] bg-[rgba(175,121,8,0.12)] text-draft'
                : 'border border-border bg-white text-muted'
            "
            @click="status = 'DRAFT'"
          >
            Rascunho
          </button>
          <button
            type="button"
            class="rounded-full px-4 py-2 text-[13.5px] font-semibold"
            :class="
              status === 'READY'
                ? 'border border-[rgba(59,109,17,0.5)] bg-[rgba(59,109,17,0.12)] text-success'
                : 'border border-border bg-white text-muted'
            "
            @click="status = 'READY'"
          >
            Pronto
          </button>
        </div>
      </div>

      <button
        type="submit"
        :disabled="!isValid"
        class="self-start rounded-[7px] px-6 py-[11px] text-sm font-semibold"
        :class="
          isValid
            ? 'cursor-pointer bg-primary text-white hover:bg-primary-hover'
            : 'cursor-not-allowed bg-disabled text-disabled-text'
        "
      >
        Salvar checklist
      </button>
    </div>

    <div>
      <div class="mb-2 text-[13px] font-semibold text-ink">
        Itens <span class="font-medium text-muted">({{ selectedCountLabel }})</span>
      </div>
      <p
        v-if="props.items.length === 0"
        class="rounded-lg border border-dashed border-border px-4 py-4 text-center text-[13.5px] text-muted"
      >
        Nenhum item cadastrado. Cadastre itens antes de montar um checklist.
      </p>
      <div v-else class="flex max-h-[340px] flex-col gap-0.5 overflow-y-auto rounded-[10px] border border-border p-1.5">
        <label
          v-for="item in props.items"
          :key="item.id"
          class="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-[9px] text-sm text-ink hover:bg-surface"
        >
          <input
            type="checkbox"
            :checked="selectedItemIds.includes(item.id)"
            class="h-4 w-4 shrink-0 cursor-pointer"
            @change="toggleItem(item.id, ($event.target as HTMLInputElement).checked)"
          />
          {{ item.description }}
        </label>
      </div>
    </div>
  </form>
</template>
