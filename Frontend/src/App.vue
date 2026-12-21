<script setup>
import { ref, computed } from 'vue'

// 'home' | 'studio' | 'notebook' | 'login' | 'signup'
const page = ref('home')
const authMode = ref('login')
const fileInputRef = ref(null)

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
const statusMessage = ref('')
const authNotice = ref('')
const email = ref('')
const password = ref('')
const fullName = ref('')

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
  const file = event.target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    const cleanName = file.name.replace(/\.[^/.]+$/, '') || 'مساحة مرفوعة'
    current.value = {
      id: 'upload-' + Date.now(),
      title: cleanName,
      spaceType: 'صالات',
      image: String(reader.result),
      ratios: { primary: 60, secondary: 30, accent: 10 },
      colors: { primary: '#F2EFE8', secondary: '#35495E', accent: '#A67C52' },
      notes: [
        'توزيع أولي للسطح الأساسي قبل التعديل.',
        'موازنة الكتل المتوسطة مع اتجاه الضوء.',
        'تحديد نقطة استقرار واحدة داخل اللقطة.'
      ]
    }
    statusMessage.value = 'تم تحميل الصورة؛ يمكنك حفظها في الدفتر.'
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
[21/12/2026 08:27 ص] Khadija Ahmed: <template>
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
          <h2 class="hero-title">الذائقة تبدأ بلحظة انتباه صادقة.</h2>
          <p class="hero-story">
            وُلدت «نَظْرَة» من فكرة بسيطة: قبل أن نغيّر جداراً أو نشتري قطعة أثاث، نحتاج أن نعرف
            لماذا ترتاح أعيننا في مكان وتضيق في آخر. نجمع بين هدوء الورق وإحساس القاعدة لتكون
            الخطوة التالية أوضح.
          </p>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button class="btn-primary" @click="goTo('studio')">ابدئي التحليل</button>
            <button class="btn-secondary" @click="goTo('notebook')">افتحي الدفتر</button>
          </div>
        </div>

        <div class="hero-visual">
          <img :src="samples[0].image" alt="مساحة داخلية هادئة" />
        </div>
      </section>

      <section class="story-strip">
        <article class="card">
          <strong>الحضور</strong>
          <p class="brand-sub" style="margin-top: 6px; line-height: 1.7;">
            قراءة المساحة كما هي في ضوئها الطبيعي قبل أي حكم سريع.
          </p>
        </article>
        <article class="card">
          <strong>الاتزان</strong>
          <p class="brand-sub" style="margin-top: 6px; line-height: 1.7;">
            فهم كيف يتقاسم الهدوء والعمق واللمسة المميزة حضور الغرفة.
          </p>
        </article>
        <article class="card">
          <strong>الاستمرار</strong>
          <p class="brand-sub" style="margin-top: 6px; line-height: 1.7;">
            الاحتفاظ بما يعلّمك في دفتر واحد يرافق اختياراتك القادمة.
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

      <aside class="card">
        <span style="font-size: 0.85rem; color: var(--ink-muted);">{{ current.spaceType }}</span>
        <h2 style="margin: 4px 0 8px;">{{ current.title }}</h2>

        <div class="ratio-bar">
          <div :style="{ width: current.ratios.primary + '%', background: current.colors.primary }"></div>
          <div :style="{ width: current.ratios.secondary + '%', background: current.colors.secondary }"></div>
          <div :style="{ width: current.ratios.accent + '%', background: current.colors.accent }"></div>
        </div>

        <ul class="lesson-list">
          <li v-for="(note, idx) in current.notes" :key="idx">{{ note }}</li>
        </ul>

        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button class="btn-primary" @click="saveToNotebook">حفظ في الدفتر</button>
          <button class="btn-secondary" @click="goTo('notebook')">عرض الدفتر</button>
        </div>

        <p v-if="statusMessage" style="margin-top: 12px; font-size: 0.9rem; color: var(--accent-warm);">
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

      <div class="history-grid">
        <article
          v-for="item in filteredNotebook"
          :key="item.id"
          style="border: 1px solid var(--border-soft); border-radius: 14px; overflow: hidden; background: var(--bg-linen);"
        >
          <img :src="item.image" :alt="item.title" style="width: 100%; height: 150px; object-fit: cover; display: block;" />
          <div style="padding: 12px;">
            <strong>{{ item.title }}</strong>
            <div style="font-size: 0.82rem; color: var(--ink-muted); margin: 4px 0 10px;">{{ item.spaceType }}</div>
            <button class="btn-secondary" style="width: 100%;" @click="openStudioWithSample(item)">فتح في التحليل</button>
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

        <p v-if="authNotice" style="margin-top: 12px; font-size: 0.9rem; color: var(--accent-warm);">
          {{ authNotice }}
        </p>
      </div>
    </section>
  </div>
</template>