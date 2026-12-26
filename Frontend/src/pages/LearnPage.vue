<script setup>
import { ref, computed } from 'vue'
import { goTo, studioTab } from '../store.js'
import { samples } from '../data/samples.js'

const lessons = [
  {
    title: 'التصوير',
    goal: 'كيف نلتقط صورة واضحة للغرفة؟',
    points: [
      'التصوير بالنهار: نفتح الستائر ونستفيد من الضوء الطبيعي.',
      'زاوية الغرفة: التصوير من الزاوية يُظهر أكبر جزء من الغرفة.',
      'ارتفاع الصدر: الجوال مستوٍ (بدون رفع أو إنزال).',
      'بدون عدسة واسعة: نتجنب (0.5) حتى لا تتشوه أبعاد الغرفة.'
    ],
    task: 'نصوّر الغرفة بالنهار وبالليل ونقارن بينهما.',
    sample: 0,
    tab: 'colors'
  },
  {
    title: 'الألوان',
    goal: 'كيف نختار ألوان الغرفة بسهولة؟ (قاعدة 60-30-10 دليل للبداية)',
    points: [
      'اللون الأساسي (60%): للجدران والأرضية (نختار لوناً هادئاً ومريحاً).',
      'اللون الثانوي (30%): للأثاث والستائر (لون يكمل الأساسي ويدعمه).',
      'لمسة التمييز (10%): للوسائد واللوحات والتحف (لون حيوي يلفت العين).'
    ],
    task: 'ما الألوان الأساسية والثانوية في الغرفة الآن؟',
    sample: 0,
    tab: 'colors'
  },
  {
    title: 'الإضاءة',
    goal: 'كيف ننير الغرفة بشكل مريح؟',
    points: [
      'ضوء طبيعي: من النوافذ خلال النهار (نستفيد منه قدر الإمكان).',
      'ضوء دافئ: للاسترخاء والنوم (غرف النوم والمعيشة).',
      'ضوء بارد/أبيض: للتركيز والعمل (المذاكرة والمطبخ).',
      'تنويع الإضاءة: توزيع النور بين السقف والأباجورات وإضاءة الجدران.'
    ],
    task: 'ما هي مصادر الضوء الموجودة في الغرفة الآن؟',
    sample: 1,
    tab: 'light'
  }
]

const active = ref(0)
const lesson = computed(() => lessons[active.value])

function practice() {
  studioTab.value = lesson.value.tab
  goTo('studio')
}
</script>

<template>
  <main class="learn">
    <nav class="nav-pills" aria-label="الدروس">
      <button v-for="(l, i) in lessons" :key="l.title" class="nav-btn" :class="{ active: active === i }" @click="active = i">
        {{ i + 1 }}. {{ l.title }}
      </button>
    </nav>

    <article class="card lesson">
      <img :src="samples[lesson.sample].image" :alt="samples[lesson.sample].title" />
      <div>
        <h2>{{ lesson.title }}</h2>
        <p class="brand-sub">{{ lesson.goal }}</p>
        <ul class="lesson-list">
          <li v-for="p in lesson.points" :key="p">{{ p }}</li>
        </ul>
        <p class="task"><strong>تمرين:</strong> {{ lesson.task }}</p>
        <button class="btn-primary" @click="practice">تطبيق عملي</button>
      </div>
    </article>
  </main>
</template>

<style scoped>
.learn { display: flex; flex-direction: column; gap: 16px; }
.lesson { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 24px; align-items: start; }
.lesson img { width: 100%; max-height: 380px; object-fit: cover; border-radius: 14px; }
.lesson h2 { margin: 0 0 6px; }
.task { padding: 12px; border-radius: 12px; background: var(--bg-linen); line-height: 1.8; }
@media (max-width: 760px) { .lesson { grid-template-columns: minmax(0, 1fr); } }
</style>
