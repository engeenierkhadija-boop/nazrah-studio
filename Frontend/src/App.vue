<script setup>
import { ref, computed, onMounted, watch } from 'vue'

// 'home' | 'studio' | 'notebook' | 'login' | 'signup'
const page = ref('home')
const authMode = ref('login')
const fileInputRef = ref(null)
const isExtracting = ref(false)
const samples = [
  {
    id: 'living-warm',
    title: 'صالة معيشة دافئة',
    spaceType: 'صالات',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80',
    ratios: { primary: 60, secondary: 30, accent: 10 },
    colors: { primary: '#F2EFE8', secondary: '#A67C52', accent: '#35495E' },
    notes: [
      'المساحة الأوسع تمنح العين نفساً قبل أي تفصيل.',
      'الخامة الدافئة توازن برودة الجدران المحايدة.',
      'لمسة داكنة واحدة تكفي لتثبيت مركز الغرفة.'
    ]
  },
  {
    id: 'bedroom-calm',
    title: 'غرفة نوم هادئة',
    spaceType: 'غرف نوم',
    image: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=80',
    ratios: { primary: 60, secondary: 30, accent: 10 },
    colors: { primary: '#EFEAE2', secondary: '#8C7A6B', accent: '#35495E' },
    notes: [
      'تدرّج منخفض التباين يهدّئ الإيقاع البصري.',
      'تجانس الملمس يربط السرير بالستائر دون تكلف.',
      'نقطة تركيز خفيفة تمنع تشتت الزوايا.'
    ]
  },
  {
    id: 'study-focus',
    title: 'زاوية عمل ومكتب',
    spaceType: 'مكاتب',
    image: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1000&q=80',
    ratios: { primary: 60, secondary: 30, accent: 10 },
    colors: { primary: '#F5F2EB', secondary: '#6E7F8D', accent: '#A67C52' },
    notes: [
      'سطح مكتب فاتح يقلل إجهاد القراءة الطويلة.',
      'تدرج رمادي-أزرق يحافظ على صفاء الذهن.',
      'لمسة خشبية محدودة تكسر رتابة الأدوات.'
    ]
  }
]

const current = ref({ ...samples[0], notes: [...samples[0].notes] })
const selectedFilter = ref('الكل')
const notebookItems = ref([{ ...samples[0], notes: [...samples[0].notes] }])
const STORAGE_KEY = 'nazrah_notebook_v1'

onMounted(() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        notebookItems.value = parsed
      }
    }
  } catch {
    // تجاهل أي بيانات تالفة في التخزين المحلي
  }
})

watch(
  notebookItems,
  (items) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // لو الصورة المرفوعة كبيرة جداً وتجاوزت حد localStorage
      statusMessage.value = 'الصورة كبيرة للتخزين الدائم؛ بقيت في الجلسة الحالية.'
    }
  },
  { deep: true }
)

function removeFromNotebook(id) {
  notebookItems.value = notebookItems.value.filter((item) => item.id !== id)
}

const statusMessage = ref('')
const authNotice = ref('')
const email = ref('')
const password = ref('')
const fullName = ref('')

function rgbToHex(r, g, b) {
  const toHex = (n) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
  return '#' + toHex(r) + toHex(g) + toHex(b)
}

function colorDistance(a, b) {
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b)
}

function extractPaletteFromDataUrl(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const size = 64
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) {
        resolve({ primary: '#f2efe8', secondary: '#35495e', accent: '#a67c52' })
        return
      }

      ctx.drawImage(img, 0, 0, size, size)
      const imageData = ctx.getImageData(0, 0, size, size)
      const data = imageData.data
      const buckets = new Map()
      for (let i = 0; i < data.length; i += 4) {
        const alpha = data[i + 3]
        if (alpha < 128) continue
        const r = Math.round(data[i] / 24) * 24
        const g = Math.round(data[i + 1] / 24) * 24
        const b = Math.round(data[i + 2] / 24) * 24
        const key = r + ',' + g + ',' + b
        const entry = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0 }
        entry.r += data[i]
        entry.g += data[i + 1]
        entry.b += data[i + 2]
        entry.count += 1
        buckets.set(key, entry)
      }

      const sorted = Array.from(buckets.values())
        .map((e) => ({
          r: e.r / e.count,
          g: e.g / e.count,
          b: e.b / e.count,
          count: e.count
        }))
        .sort((a, b) => b.count - a.count)

      const picked = []
      for (const candidate of sorted) {
        if (picked.every((p) => colorDistance(p, candidate) > 55)) {
          picked.push(candidate)
        }
        if (picked.length === 3) break
      }

      const fallback = [
        { r: 242, g: 239, b: 232 },
        { r: 53, g: 73, b: 94 },
        { r: 166, g: 124, b: 82 }
      ]
      while (picked.length < 3) picked.push(fallback[picked.length])

      resolve({
        primary: rgbToHex(picked[0].r, picked[0].g, picked[0].b),
        secondary: rgbToHex(picked[1].r, picked[1].g, picked[1].b),
        accent: rgbToHex(picked[2].r, picked[2].g, picked[2].b)
      })
    }
    img.onerror = () => {
      resolve({ primary: '#f2efe8', secondary: '#35495e', accent: '#a67c52' })
    }
    img.src = dataUrl
  })
}

function goTo(target) {
  page.value = target
  statusMessage.value = ''
  authNotice.value = ''
  if (target === 'login') authMode.value = 'login'
  if (target === 'signup') authMode.value = 'signup'
}

function openStudioWithSample(sample) {
  current.value = { ...sample, notes: [...sample.notes] }
  page.value = 'studio'
  statusMessage.value = ''
}

function triggerUpload() {
  fileInputRef.value?.click()
}

function handleFileUpload(event) {
  const input = event.target
  const file = input.files && input.files[0]
  if (!file) return

  isExtracting.value = true
  const reader = new FileReader()

  reader.onload = async () => {
    try {
      const dataUrl = String(reader.result || '')
      const palette = await extractPaletteFromDataUrl(dataUrl)
      const cleanName = file.name.replace(/\.[^/.]+$/, '') || 'مساحة مرفوعة'

      current.value = {
        id: 'upload-' + Date.now(),
        title: cleanName,
        spaceType: 'صالات',
        image: dataUrl,
        ratios: { primary: 60, secondary: 30, accent: 10 },
        colors: palette,
        notes: [
          'اللون السائد المستخرج: ' + palette.primary,
          'اللون الثانوي المستخرج: ' + palette.secondary,
          'لمسة التركيز المستخرجة: ' + palette.accent
        ]
      }
      statusMessage.value = 'تم استخراج الألوان من الصورة؛ راجعي العنوان والتصنيف ثم احفظي.'
    } catch (err) {
      statusMessage.value = 'تعذّر استخراج الألوان من الصورة.'
    } finally {
      isExtracting.value = false
      input.value = ''
    }
  }

  reader.onerror = () => {
    isExtracting.value = false
    statusMessage.value = 'تعذّر قراءة الصورة.'
  }

  reader.readAsDataURL(file)
}

function saveToNotebook() {
  const exists = notebookItems.value.some((item) => item.id === current.value.id)
  if (!exists) {
    notebookItems.value.unshift({ ...current.value, notes: [...current.value.notes] })
  }
  statusMessage.value = 'أُضيفت اللقطة إلى الدفتر.'
}

function submitAuth() {
  if (!email.value.trim()) {
    authNotice.value = 'أدخلي البريد الإلكتروني للمتابعة.'
    return
  }
  authNotice.value =
    authMode.value === 'login'
      ? 'تم تسجيل الدخول محلياً؛ سنربط الجلسة بالخادم لاحقاً.'
      : 'تم إنشاء الحساب محلياً؛ سنربط التسجيل بالخادم لاحقاً.'
}

const filteredNotebook = computed(() => {
  if (selectedFilter.value === 'الكل') return notebookItems.value
  return notebookItems.value.filter((item) => item.spaceType === selectedFilter.value)
})
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand-lockup" @click="goTo('home')" style="cursor: pointer;">
        <div class="brand-mark" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" stroke-width="1.5" />
            <path d="M6.5 12C8.2 9.3 10 8 12 8C14 8 15.8 9.3 17.5 12C15.8 14.7 14 16 12 16C10 16 8.2 14.7 6.5 12Z" stroke="currentColor" stroke-width="1.5" />
            <circle cx="12" cy="12" r="1.8" fill="#A67C52" />
          </svg>
        </div>
        <div>
          <h1 class="brand-title">نَظْرَة</h1>
          <p class="brand-sub">ألقِ نظرة، وتعلّم القاعدة</p>
        </div>
      </div>

      <nav class="nav-pills">
        <button class="nav-btn" :class="{ active: page === 'home' }" @click="goTo('home')">
          الرئيسية
        </button>
        <button class="nav-btn" :class="{ active: page === 'studio' }" @click="goTo('studio')">
          التحليل
        </button>
        <button class="nav-btn" :class="{ active: page === 'notebook' }" @click="goTo('notebook')">
          الدفتر ({{ notebookItems.length }})
        </button>
        <button class="nav-btn" :class="{ active: page === 'login' }" @click="goTo('login')">
          دخول
        </button>
      </nav>
    </header>

    <!-- 1. الصفحة الرئيسية: قصة البراند -->
    <main v-if="page === 'home'">
      <section class="hero-card">
        <div>
          <h2 class="hero-title">تعلّم كيف تُقرأ المساحة قبل أن تغيّرها.</h2>
          <p class="hero-story">
            كثير منا يعجبه شكل غرفة في صورة، لكنه لا يعرف السبب: هل هو توازن الألوان، أم اتجاه الضوء، أم ترتيب الكتل؟ «نَظْرَة» بدأت لتقرّب هذا الفهم خطوة عملية؛ ترفع صورة أو تختار نموذجاً، تلاحظ النسب وتوزيع العناصر، وتبني عيناً أدق مع الوقت.
          </p>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button class="btn-primary" @click="goTo('studio')">ابدأ التحليل</button>
            <button class="btn-secondary" @click="goTo('notebook')">افتح الدفتر</button>
          </div>
        </div>

        <div class="hero-visual">
          <img :src="samples[0].image" alt="مساحة داخلية هادئة" />
        </div>
      </section>

      <section class="story-strip">
        <article class="card">
          <strong>الملاحظة</strong>
          <p class="brand-sub" style="margin-top: 6px; line-height: 1.7;">
            البدء من اللقطة نفسها لا من القوائم الجاهزة.
          </p>
        </article>
        <article class="card">
          <strong>القاعدة</strong>
          <p class="brand-sub" style="margin-top: 6px; line-height: 1.7;">
            ربط الإحساس العام بتوزيع واضح يسهل استيعابه.
          </p>
        </article>
        <article class="card">
          <strong>المراجعة</strong>
          <p class="brand-sub" style="margin-top: 6px; line-height: 1.7;">
            جمع التجارب في مكان واحد للرجوع إليها عند الحاجة.
          </p>
        </article>
      </section>
    </main>

   <!-- 2. صفحة التحليل المستقلة -->
    <main v-else-if="page === 'studio'" class="grid-main">
      <section class="card">
        <input
          ref="fileInputRef"
          type="file"
          accept="image/*"
          style="display: none;"
          @change="handleFileUpload"
        />

        <button type="button" class="plus-upload-btn" @click="triggerUpload">
          <span class="plus-circle" aria-hidden="true">+</span>
          <strong>إضافة صورة غرفة للتحليل</strong>
          <span class="brand-sub">أو اختاري لقطة جاهزة بالأسفل</span>
        </button>

        <div class="samples-row">
          <button
            v-for="sample in samples"
            :key="sample.id"
            class="nav-btn"
            @click="openStudioWithSample(sample)"
          >
            {{ sample.title }}
          </button>
        </div>

        <div style="margin-top: 16px;">
          <img
            :src="current.image"
            :alt="current.title"
            style="width: 100%; height: 320px; object-fit: cover; border-radius: 14px; display: block;"
          />
        </div>
      </section>

      <aside class="card studio-inspector">
        <div class="inspector-fields">
          <label class="inspector-label">
            عنوان المساحة
            <input
              v-model="current.title"
              type="text"
              class="inspector-input"
              placeholder="اكتبي عنواناً للقطة"
            />
          </label>

          <label class="inspector-label">
            نوع الفراغ
            <select v-model="current.spaceType" class="inspector-input">
              <option value="صالات">صالات</option>
              <option value="غرف نوم">غرف نوم</option>
              <option value="مكاتب">مكاتب</option>
            </select>
          </label>
        </div>

        <span style="font-size: 0.9rem; color: var(--ink-muted);">{{ current.spaceType }}</span>
        <h2 style="margin: 4px 0 10px;">{{ current.title }}</h2>

        <div class="ratio-bar">
          <div :style="{ width: current.ratios.primary + '%', background: current.colors.primary }"></div>
          <div :style="{ width: current.ratios.secondary + '%', background: current.colors.secondary }"></div>
          <div :style="{ width: current.ratios.accent + '%', background: current.colors.accent }"></div>
        </div>

        <div style="display: flex; gap: 12px; flex-wrap: wrap; font-size: 0.9rem; color: var(--ink-muted); margin-bottom: 12px;">
          <span>60% <span dir="ltr" style="unicode-bidi: isolate;">{{ current.colors.primary }}</span></span>
          <span>30% <span dir="ltr" style="unicode-bidi: isolate;">{{ current.colors.secondary }}</span></span>
          <span>10% <span dir="ltr" style="unicode-bidi: isolate;">{{ current.colors.accent }}</span></span>
        </div>

        <ul class="lesson-list">
          <li v-for="(note, idx) in current.notes" :key="idx">{{ note }}</li>
        </ul>

        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button class="btn-primary" :disabled="isExtracting" @click="saveToNotebook">
            {{ isExtracting ? 'جاري استخراج الألوان...' : 'حفظ في الدفتر' }}
          </button>
          <button class="btn-secondary" @click="goTo('notebook')">عرض الدفتر</button>
        </div>

        <p v-if="statusMessage" style="margin-top: 12px; font-size: 0.95rem; color: var(--accent-warm);">
          {{ statusMessage }}
        </p>
      </aside>
    </main>

    <!-- 3. صفحة الدفتر -->
    <section v-else-if="page === 'notebook'" class="card">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 16px;">
        <h2 style="margin: 0;">الدفتر</h2>
        <div class="nav-pills">
          <button
            v-for="filter in ['الكل', 'صالات', 'غرف نوم', 'مكاتب']"
            :key="filter"
            class="nav-btn"
            :class="{ active: selectedFilter === filter }"
            @click="selectedFilter = filter"
          >
            {{ filter }}
          </button>
        </div>
      </div>

      <div v-if="filteredNotebook.length === 0" style="padding: 16px 0;">
        <p class="brand-sub" style="margin: 0 0 12px; font-size: 0.98rem;">
          لا توجد عناصر محفوظة في هذا التصنيف حالياً.
        </p>
        <button class="btn-primary" @click="goTo('studio')">الانتقال إلى التحليل</button>
      </div>

      <div v-else class="history-grid">
        <article
          v-for="item in filteredNotebook"
          :key="item.id"
          style="border: 1px solid var(--border-soft); border-radius: 14px; overflow: hidden; background: var(--bg-linen);"
        >
          <img
            :src="item.image"
            :alt="item.title"
            style="width: 100%; height: 150px; object-fit: cover; display: block;"
          />
          <div style="padding: 12px;">
            <strong style="font-size: 1rem;">{{ item.title }}</strong>
            <div style="font-size: 0.88rem; color: var(--ink-muted); margin: 4px 0 8px;">
              {{ item.spaceType }}
            </div>

            <div class="ratio-bar" style="height: 6px; margin-bottom: 10px;">
              <div :style="{ width: (item.ratios?.primary ?? 60) + '%', background: item.colors?.primary }"></div>
              <div :style="{ width: (item.ratios?.secondary ?? 30) + '%', background: item.colors?.secondary }"></div>
              <div :style="{ width: (item.ratios?.accent ?? 10) + '%', background: item.colors?.accent }"></div>
            </div>

            <div style="display: flex; gap: 8px;">
              <button
                class="btn-secondary"
                style="flex: 1;"
                @click="openStudioWithSample(item)"
              >
                فتح في التحليل
              </button>
              <button
                type="button"
                class="btn-secondary"
                @click="removeFromNotebook(item.id)"
              >
                حذف
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>

   <!-- 4. صفحة الدخول والتسجيل المستقلة -->
    <section v-else class="auth-wrap">
      <div class="card">
        <div class="nav-pills" style="margin-bottom: 16px;">
          <button class="nav-btn" :class="{ active: authMode === 'login' }" @click="goTo('login')">
            تسجيل الدخول
          </button>
          <button class="nav-btn" :class="{ active: authMode === 'signup' }" @click="goTo('signup')">
            حساب جديد
          </button>
        </div>

        <h2 style="margin: 0 0 14px;">
          {{ authMode === 'login' ? 'أهلاً بعودتك' : 'ابدئي دفتر جديد' }}
        </h2>

        <form @submit.prevent="submitAuth">
          <div v-if="authMode === 'signup'" class="field">
            <label>الاسم</label>
            <input v-model="fullName" type="text" placeholder="اكتبي اسمك" />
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

        <p v-if="authNotice" style="margin-top: 12px; font-size: 0.95rem; color: var(--accent-warm);">
          {{ authNotice }}
        </p>
      </div>
    </section>
  </div>
</template>