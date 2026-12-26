<script setup>
import { page, notebookItems, goTo } from '../store.js'
</script>

<template>
  <header class="topbar">
    <div class="brand-lockup" style="cursor: pointer;" @click="goTo('home')">
      <div class="brand-mark" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" stroke-width="1.5" />
          <path d="M6.5 12C8.2 9.3 10 8 12 8C14 8 15.8 9.3 17.5 12C15.8 14.7 14 16 12 16C10 16 8.2 14.7 6.5 12Z" stroke="currentColor" stroke-width="1.5" />
          <circle cx="12" cy="12" r="1.8" fill="#A67C52" />
        </svg>
      </div>
      <div>
        <h1 class="brand-title">نَظْرَة</h1>
        <p class="brand-sub">نظرة أولى، ثم القاعدة</p>
      </div>
    </div>

    <nav class="nav-pills">
      <button class="nav-btn" :class="{ active: page === 'home' }" @click="goTo('home')">الرئيسية</button>
      <button class="nav-btn" :class="{ active: page === 'learn' }" @click="goTo('learn')">الأساسيات</button>
      <button class="nav-btn" :class="{ active: page === 'studio' }" @click="goTo('studio')">التحليل</button>
      <button class="nav-btn" :class="{ active: page === 'notebook' }" @click="goTo('notebook')">
        الدفتر ({{ notebookItems.length }})
      </button>
    </nav>
  </header>
</template>
