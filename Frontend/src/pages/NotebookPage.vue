<script setup>
import { ref, computed } from 'vue'
import { notebookItems, goTo, openInStudio, removeFromNotebook, lastDeleted, undoDelete } from '../store.js'

const filters = ['الكل', 'صالات', 'غرف نوم', 'مكاتب']
const selectedFilter = ref('الكل')

const filteredNotebook = computed(() => {
  if (selectedFilter.value === 'الكل') return notebookItems.value
  return notebookItems.value.filter((item) => item.spaceType === selectedFilter.value)
})
</script>

<template>
  <section class="card">
    <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 16px;">
      <h2 style="margin: 0;">الدفتر</h2>
      <div class="nav-pills">
        <button
          v-for="filter in filters"
          :key="filter"
          class="nav-btn"
          :class="{ active: selectedFilter === filter }"
          @click="selectedFilter = filter"
        >
          {{ filter }}
        </button>
      </div>
    </div>

    <div v-if="lastDeleted" role="status" style="display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 14px; margin-bottom: 14px; border-radius: 12px; background: var(--bg-linen);">
      <span>تم حذف «{{ lastDeleted.item.title }}»</span>
      <button type="button" class="btn-secondary" @click="undoDelete">تراجع</button>
    </div>

    <div v-if="filteredNotebook.length === 0" style="padding: 16px 0;">
      <p class="brand-sub" style="margin: 0 0 12px; font-size: 0.98rem;">لا توجد عناصر محفوظة في هذا التصنيف حالياً.</p>
      <button class="btn-primary" @click="goTo('studio')">الانتقال إلى التحليل</button>
    </div>

    <div v-else class="history-grid">
      <article
        v-for="item in filteredNotebook"
        :key="item.id"
        style="border: 1px solid var(--border-soft); border-radius: 14px; overflow: hidden; background: var(--bg-linen);"
      >
        <img :src="item.image" :alt="item.title" style="width: 100%; height: 150px; object-fit: cover; display: block;" />
        <div style="padding: 12px;">
          <strong style="font-size: 1rem;">{{ item.title }}</strong>
          <div style="font-size: 0.88rem; color: var(--ink-muted); margin: 4px 0 8px;">{{ item.spaceType }}</div>

          <div class="ratio-bar" style="height: 6px; margin-bottom: 10px;">
            <div :style="{ width: (item.ratios?.primary ?? 60) + '%', background: item.colors?.primary }"></div>
            <div :style="{ width: (item.ratios?.secondary ?? 30) + '%', background: item.colors?.secondary }"></div>
            <div :style="{ width: (item.ratios?.accent ?? 10) + '%', background: item.colors?.accent }"></div>
          </div>

          <div style="display: flex; gap: 8px;">
            <button class="btn-secondary" style="flex: 1;" @click="openInStudio(item)">فتح في التحليل</button>
            <button type="button" class="btn-secondary" @click="removeFromNotebook(item.id)">حذف</button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
