<script setup>
import { ref, watch } from 'vue'
import { authMode, goTo } from '../store.js'

const authNotice = ref('')
const email = ref('')
const password = ref('')
const fullName = ref('')

watch(authMode, () => (authNotice.value = ''))

function submitAuth() {
  if (!email.value.trim()) {
    authNotice.value = 'يرجى إدخال البريد الإلكتروني للمتابعة.'
    return
  }
  authNotice.value =
    authMode.value === 'login'
      ? 'تم تسجيل الدخول محلياً؛ سنربط الجلسة بالخادم لاحقاً.'
      : 'تم إنشاء الحساب محلياً؛ سنربط التسجيل بالخادم لاحقاً.'
}
</script>

<template>
  <section class="auth-wrap">
    <div class="card">
      <div class="nav-pills" style="margin-bottom: 16px;">
        <button class="nav-btn" :class="{ active: authMode === 'login' }" @click="goTo('login')">تسجيل الدخول</button>
        <button class="nav-btn" :class="{ active: authMode === 'signup' }" @click="goTo('signup')">حساب جديد</button>
      </div>

      <h2 style="margin: 0 0 14px;">{{ authMode === 'login' ? 'أهلاً بعودتك' : 'دفتر جديد' }}</h2>

      <form @submit.prevent="submitAuth">
        <div v-if="authMode === 'signup'" class="field">
          <label>الاسم</label>
          <input v-model="fullName" type="text" placeholder="الاسم" />
        </div>
        <div class="field">
          <label>البريد الإلكتروني</label>
          <input v-model="email" type="email" placeholder="name@example.com" />
        </div>
        <div class="field">
          <label>كلمة المرور</label>
          <input v-model="password" type="password" placeholder="••••••••" />
        </div>
        <button class="btn-primary" type="submit" style="width: 100%;">
          {{ authMode === 'login' ? 'دخول' : 'إنشاء الحساب' }}
        </button>
      </form>

      <p v-if="authNotice" style="margin-top: 12px; font-size: 0.95rem; color: var(--accent-warm);">{{ authNotice }}</p>
    </div>
  </section>
</template>
