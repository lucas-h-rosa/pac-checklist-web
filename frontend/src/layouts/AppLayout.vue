<script setup lang="ts"></script>

<template>
  <div class="min-h-screen bg-gray-50">
    <nav class="border-b border-gray-200 bg-white">
      <div class="mx-auto flex max-w-4xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <RouterLink to="/" class="text-sm font-semibold text-gray-800">i-PAC Checklist</RouterLink>
        <RouterLink to="/items" class="text-sm text-gray-600 hover:text-gray-900">Itens</RouterLink>
        <RouterLink to="/checklists/new" class="text-sm text-gray-600 hover:text-gray-900">
          Novo checklist
        </RouterLink>
        <RouterLink to="/checklists" class="text-sm text-gray-600 hover:text-gray-900">
          Checklists disponíveis
        </RouterLink>
      </div>
    </nav>
    <RouterView />
  </div>
</template>
