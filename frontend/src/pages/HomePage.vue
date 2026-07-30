<script setup lang="ts">
/**
 * Dashboard: ponto de entrada com atalhos para as três áreas do sistema.
 *
 * Os cards ficam num array em vez de repetidos no template — o `v-for` evita
 * duplicar a mesma marcação três vezes, e adicionar uma área nova é só incluir
 * um item aqui.
 */
const cards = [
  {
    to: '/items',
    title: 'Itens',
    description: 'Cadastrar e ver os itens de verificação disponíveis.',
  },
  {
    to: '/checklists/new',
    title: 'Checklists',
    description: 'Montar um novo checklist a partir dos itens cadastrados.',
  },
  {
    to: '/checklists',
    title: 'Checklists disponíveis',
    description: 'Ver os checklists com status Pronto.',
  },
];
</script>

<template>
  <div>
    <h1 class="mb-1.5 text-[26px] font-bold tracking-tight text-ink">PAC Checklist</h1>
    <p class="mb-8 text-[15px] text-muted">Cadastro e visualização de checklists de autocontrole.</p>

    <div class="grid gap-4" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))">
      <RouterLink
        v-for="card in cards"
        :key="card.to"
        :to="card.to"
        class="flex cursor-pointer flex-col gap-3.5 rounded-[10px] border border-border bg-white p-[22px] transition hover:border-border-strong hover:shadow-[0_4px_16px_rgba(26,26,26,0.07)]"
      >
        <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/8">
          <svg v-if="card.to === '/items'" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <line
              x1="4"
              y1="6"
              x2="16"
              y2="6"
              stroke="var(--color-primary)"
              stroke-width="1.8"
              stroke-linecap="round"
            />
            <line
              x1="4"
              y1="10"
              x2="16"
              y2="10"
              stroke="var(--color-primary)"
              stroke-width="1.8"
              stroke-linecap="round"
            />
            <line
              x1="4"
              y1="14"
              x2="12"
              y2="14"
              stroke="var(--color-primary)"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
          <svg v-else-if="card.to === '/checklists/new'" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="4" y="3" width="12" height="14" rx="2" stroke="var(--color-primary)" stroke-width="1.8" />
            <path
              d="M7 9.5 L9 11.5 L13 7"
              stroke="var(--color-primary)"
              stroke-width="1.8"
              fill="none"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <svg v-else width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="3" y="5" width="11" height="12" rx="2" stroke="var(--color-primary)" stroke-width="1.8" />
            <rect
              x="6"
              y="2"
              width="11"
              height="12"
              rx="2"
              fill="#ffffff"
              stroke="var(--color-primary)"
              stroke-width="1.8"
            />
          </svg>
        </div>
        <div>
          <div class="mb-1 text-base font-semibold text-ink">{{ card.title }}</div>
          <div class="text-[13.5px] leading-snug text-muted">{{ card.description }}</div>
        </div>
      </RouterLink>
    </div>
  </div>
</template>
