<script setup lang="ts">
/**
 * Componente raiz.
 *
 * Só delega para o AppLayout, que contém a navegação e o <RouterView>. Manter o
 * App.vue vazio de estrutura permite trocar o layout (ou ter mais de um) sem
 * mexer na raiz.
 */
import AppLayout from './layouts/AppLayout.vue';
</script>

<template>
  <AppLayout />
</template>
