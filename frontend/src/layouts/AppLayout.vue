<script setup lang="ts">
import { useRoute } from 'vue-router';

const route = useRoute();

const links = [
  { to: '/', label: 'Início' },
  { to: '/items', label: 'Itens' },
  { to: '/checklists/new', label: 'Novo checklist' },
  { to: '/checklists', label: 'Checklists disponíveis' },
];

function isActive(to: string): boolean {
  return route.path === to;
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-white">
    <nav class="sticky top-0 z-10 border-b border-border bg-white">
      <div class="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-7 gap-y-2 px-6 py-3.5">
        <RouterLink to="/" class="text-[15px] font-bold tracking-tight text-ink">
          PAC Checklist
        </RouterLink>
        <div class="ml-auto flex flex-wrap gap-0.5">
          <RouterLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="rounded-md px-3 py-2 text-sm hover:bg-surface"
            :class="isActive(link.to) ? 'font-bold text-primary' : 'font-medium text-muted'"
          >
            {{ link.label }}
          </RouterLink>
        </div>
      </div>
    </nav>
    <main class="mx-auto w-full max-w-[1120px] flex-1 px-6 pb-18 pt-10">
      <RouterView />
    </main>
  </div>
</template>
