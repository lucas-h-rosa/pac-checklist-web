<script setup lang="ts">
/**
 * Tela de detalhe do checklist: nome, descrição, itens vinculados e a execução
 * (marcar cada item como Conforme / Não conforme).
 *
 * Sobre o "modo execução": é apenas um estado de interface que decide se os
 * botões de marcação aparecem. Ele não representa uma execução no banco — cada
 * clique já é persistido imediatamente. "Concluir execução" só fecha o modo de
 * marcação; nada é enviado nesse momento.
 *
 * Consequência importante: o resumo e os ícones derivam dos dados persistidos
 * (`item.result`), não desse estado local. Por isso continuam corretos depois de
 * recarregar a página ou voltar para o checklist outro dia.
 */
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useChecklistsStore } from '../stores/checklists';
import type { ExecutionResult } from '../types/checklist';

const route = useRoute();
const store = useChecklistsStore();
const executionMode = ref(false);

onMounted(() => {
  const id = Number(route.params.id);
  // Começa fora do modo execução: ao abrir o checklist, o usuário primeiro vê o
  // conteúdo, e só entra em execução se quiser.
  executionMode.value = false;
  void store.loadById(id);
});

// `?? []` evita erro enquanto o checklist ainda está carregando (selectedChecklist
// é null nesse intervalo).
const items = computed(() => store.selectedChecklist?.items ?? []);

// Habilita "Concluir execução" só quando nenhum item ficou sem resposta.
const allAnswered = computed(
  () => items.value.length > 0 && items.value.every((item) => item.result !== null),
);

// Indica que o checklist já foi executado ao menos parcialmente. Controla a
// exibição do resumo e o texto do botão ("Executar" vs "Executar novamente").
const anyAnswered = computed(() => items.value.some((item) => item.result !== null));

const okCount = computed(() => items.value.filter((item) => item.result === 'CONFORME').length);
const nokCount = computed(() => items.value.filter((item) => item.result === 'NAO_CONFORME').length);

async function handleSetResult(itemId: number, result: ExecutionResult): Promise<void> {
  const id = Number(route.params.id);
  await store.setItemResult(id, itemId, result);
}

function startExecution(): void {
  executionMode.value = true;
}

/**
 * Sai do modo de marcação.
 *
 * Não há chamada à API aqui porque cada resposta já foi salva no momento do
 * clique — o botão serve para o usuário sinalizar que terminou e voltar à
 * visualização com o resumo.
 */
function concludeExecution(): void {
  executionMode.value = false;
}
</script>

<template>
  <div>
    <RouterLink
      to="/checklists"
      class="mb-5 inline-flex items-center gap-1.5 text-[13.5px] text-muted hover:text-ink"
    >
      <svg width="14" height="14" viewBox="0 0 14 14">
        <path
          d="M8.5 3 L4 7 L8.5 11"
          stroke="currentColor"
          stroke-width="1.6"
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      Voltar para checklists disponíveis
    </RouterLink>

    <p v-if="store.detailLoading" class="text-sm text-muted">Carregando...</p>
    <p v-else-if="store.detailError" class="text-sm text-danger">{{ store.detailError }}</p>

    <template v-else-if="store.selectedChecklist">
      <h1 class="mb-2.5 text-[22px] font-bold text-ink">{{ store.selectedChecklist.name }}</h1>
      <p v-if="store.selectedChecklist.description" class="mb-5 text-sm leading-relaxed text-muted">
        {{ store.selectedChecklist.description }}
      </p>

      <div class="mb-2.5 flex items-center justify-between gap-3">
        <div class="text-[13px] font-semibold text-ink">Itens do checklist</div>
        <button
          v-if="store.selectedChecklist.status === 'READY' && !executionMode"
          type="button"
          class="rounded-[7px] border border-primary bg-white px-3.5 py-[7px] text-[13px] font-semibold text-primary hover:bg-primary/6"
          @click="startExecution"
        >
          {{ anyAnswered ? 'Executar novamente o checklist' : 'Executar checklist' }}
        </button>
      </div>

      <p v-if="store.executionError" class="mb-3 text-sm text-danger">{{ store.executionError }}</p>

      <div
        v-if="!executionMode && anyAnswered"
        class="mb-3.5 flex flex-wrap gap-4 rounded-lg border border-border bg-surface px-4 py-3 text-[13.5px]"
      >
        <span class="font-semibold text-success">{{ okCount }} conforme(s)</span>
        <span class="font-semibold text-danger">{{ nokCount }} não conforme(s)</span>
      </div>

      <div class="flex flex-col gap-2">
        <div
          v-for="item in items"
          :key="item.id"
          class="flex items-center justify-between gap-2.5 rounded-lg border border-divider px-3.5 py-[11px] text-sm text-ink"
        >
          <div class="flex items-center gap-2.5">
            <svg
              v-if="item.result === 'CONFORME'"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              class="shrink-0"
            >
              <rect
                x="1"
                y="1"
                width="14"
                height="14"
                rx="4"
                fill="rgba(59,109,17,0.1)"
                stroke="rgba(59,109,17,0.4)"
              />
              <path
                d="M4.5 8 L7 10.5 L11.5 5.5"
                stroke="#3b6d11"
                stroke-width="1.6"
                fill="none"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <svg
              v-else-if="item.result === 'NAO_CONFORME'"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              class="shrink-0"
            >
              <rect
                x="1"
                y="1"
                width="14"
                height="14"
                rx="4"
                fill="rgba(234,73,46,0.1)"
                stroke="rgba(234,73,46,0.4)"
              />
              <path
                d="M5.5 5.5 L10.5 10.5 M10.5 5.5 L5.5 10.5"
                stroke="#ea492e"
                stroke-width="1.6"
                fill="none"
                stroke-linecap="round"
              />
            </svg>
            <svg v-else width="16" height="16" viewBox="0 0 16 16" class="shrink-0">
              <rect x="1" y="1" width="14" height="14" rx="4" fill="#ffffff" stroke="#e6e3dd" />
            </svg>
            {{ item.description }}
          </div>
          <div v-if="executionMode" class="flex shrink-0 gap-1.5">
            <button
              type="button"
              class="rounded-full px-3 py-[5px] text-[12.5px] font-semibold"
              :class="
                item.result === 'CONFORME'
                  ? 'border border-[rgba(59,109,17,0.5)] bg-[rgba(59,109,17,0.12)] text-success'
                  : 'border border-border bg-white text-muted'
              "
              @click="handleSetResult(item.id, 'CONFORME')"
            >
              Conforme
            </button>
            <button
              type="button"
              class="rounded-full px-3 py-[5px] text-[12.5px] font-semibold"
              :class="
                item.result === 'NAO_CONFORME'
                  ? 'border border-[rgba(234,73,46,0.5)] bg-[rgba(234,73,46,0.12)] text-danger'
                  : 'border border-border bg-white text-muted'
              "
              @click="handleSetResult(item.id, 'NAO_CONFORME')"
            >
              Não conforme
            </button>
          </div>
        </div>
      </div>

      <button
        v-if="executionMode"
        type="button"
        :disabled="!allAnswered"
        class="mt-[18px] rounded-[7px] px-6 py-[11px] text-sm font-semibold"
        :class="
          allAnswered
            ? 'cursor-pointer bg-primary text-white hover:bg-primary-hover'
            : 'cursor-not-allowed bg-disabled text-disabled-text'
        "
        @click="concludeExecution"
      >
        Concluir execução
      </button>
    </template>
  </div>
</template>
