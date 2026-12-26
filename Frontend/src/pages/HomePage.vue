<script setup>
import { goTo } from '../store.js'
import { samples } from '../data/samples.js'
</script>

<template>
  <main>
    <section class="hero-card">
      <div>
        <h2 class="hero-title">كيف نقرأ المساحة قبل أن نغيّرها؟</h2>
        <p class="hero-story">
          كثير منا يعجبه شكل غرفة في صورة، لكنه لا يعرف السبب: هل هو توازن الألوان، أم اتجاه الضوء، أم ترتيب الكتل؟ «نَظْرَة» بدأت لتقرّب هذا الفهم خطوة عملية؛ نرفع صورة أو نختار نموذجاً، نلاحظ اللون والضوء والكتلة، ونبني عيناً أدق مع الوقت.
        </p>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button class="btn-primary" @click="goTo('studio')">بدء التحليل</button>
          <button class="btn-secondary" @click="goTo('learn')">الأساسيات</button>
          <button class="btn-secondary" @click="goTo('notebook')">الدفتر</button>
        </div>
      </div>
      <div class="hero-visual">
        <img :src="samples[0].image" alt="مساحة داخلية هادئة" />
      </div>
    </section>

    <h2 style="margin: 28px 0 0;">كيف يشتغل؟</h2>
    <section class="story-strip">
      <article class="card">
        <strong>1. رفع صورة</strong>
        <p class="brand-sub" style="margin-top: 6px; line-height: 1.7;">صورة غرفة أو إحدى العينات الجاهزة.</p>
      </article>
      <article class="card">
        <strong>2. الملاحظة</strong>
        <p class="brand-sub" style="margin-top: 6px; line-height: 1.7;">أين تذهب العين أولاً؟ من أين يأتي الضوء؟ أي جهة أثقل؟</p>
      </article>
      <article class="card">
        <strong>3. الحفظ والمقارنة</strong>
        <p class="brand-sub" style="margin-top: 6px; line-height: 1.7;">ندوّن الملاحظة ونرجع لها بعد التغيير.</p>
      </article>
    </section>
    <p class="brand-sub" style="margin-top: 14px; text-align: center;">الصور تبقى في المتصفح ولا تُرفع إلى أي خادم.</p>
  </main>
</template>
