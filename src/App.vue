<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { Routes } from './main';
import { onMounted } from 'vue';

const router = useRouter();
const route = useRoute();

const handleRedirect = () => {
  const userId = localStorage.getItem('userId');

  if (!userId) {
    router.push({ path: Routes.LOGIN, query: route.query });
  } else if (route.path === Routes.HOME) {
    router.push({ path: `${Routes.USER}/${userId}`, query: route.query });
  }
};

onMounted(() => {
  router.isReady().then(() => {
    handleRedirect();
  });
});
</script>

<template>
  <div class="layout">
    <router-view />
  </div>
</template>

<style scoped></style>
