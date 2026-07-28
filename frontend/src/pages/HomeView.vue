<script setup lang="ts"></script>

<template>
  <main class="mx-auto max-w-4xl px-4 py-8">
    <h1 class="mb-6 text-xl font-semibold text-gray-800">i-PAC Checklist App</h1>

    <div class="grid gap-4 sm:grid-cols-3">
      <RouterLink
        to="/items"
        class="rounded border border-gray-200 p-4 text-center shadow-sm transition hover:shadow-md"
      >
        <span class="text-sm font-medium text-gray-800">Itens</span>
      </RouterLink>
      <RouterLink
        to="/checklists/new"
        class="rounded border border-gray-200 p-4 text-center shadow-sm transition hover:shadow-md"
      >
        <span class="text-sm font-medium text-gray-800">Novo checklist</span>
      </RouterLink>
      <RouterLink
        to="/checklists"
        class="rounded border border-gray-200 p-4 text-center shadow-sm transition hover:shadow-md"
      >
        <span class="text-sm font-medium text-gray-800">Checklists disponíveis</span>
      </RouterLink>
    </div>
  </main>
</template>
