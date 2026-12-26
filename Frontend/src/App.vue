<script setup>
import { page } from './store.js'
import AppHeader from './components/AppHeader.vue'
import HomePage from './pages/HomePage.vue'
import LearnPage from './pages/LearnPage.vue'
import StudioPage from './pages/StudioPage.vue'
import NotebookPage from './pages/NotebookPage.vue'
import AuthPage from './pages/AuthPage.vue'
</script>

<template>
  <div class="app-shell">
    <AppHeader />
    <HomePage v-if="page === 'home'" />
    <LearnPage v-else-if="page === 'learn'" />
    <StudioPage v-else-if="page === 'studio'" />
    <NotebookPage v-else-if="page === 'notebook'" />
    <AuthPage v-else />

    <footer class="brand-sub" style="text-align: center; margin-top: 40px; padding-top: 16px; border-top: 1px solid var(--border-soft);">
      نَظْرَة · تصميم وتطوير م. خديجة أحمد
    </footer>
  </div>
</template>
