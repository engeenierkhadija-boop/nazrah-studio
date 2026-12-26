<script setup>
import { ref, computed, watch } from 'vue'
import { current, statusMessage, goTo, openInStudio, saveToNotebook, studioTab } from '../store.js'
import { samples } from '../data/samples.js'
import { analyzeImage } from '../imageAnalyzer.js'
import ImageStage from '../components/ImageStage.vue'
import { analyzePixels } from '../imageAnalyzer.js'
import { massBalance, readPixels } from '../massAnalyzer.js'

const fileInputRef = ref(null)
const isExtracting = ref(false)

async function handleFileUpload(event) {
  const input = event.target
  const file = input.files?.[0]
  if (!file) return

  isExtracting.value = true
  try {
    const { image, colors, ratios, light } = await analyzeImage(file)
    current.value = {
      id: 'upload-' + Date.now(),
      title: file.name.replace(/\.[^/.]+$/, '') || 'مساحة مرفوعة',
      spaceType: 'صالات',
      image, colors, ratios, light,
      notes: [
        `سطوع الصورة: ${light.brightness}%`,
        `حرارة الألوان: ${light.temperature}`,
        `التباين: ${light.contrast}`
      ]
    }
    statusMessage.value = 'تم التحليل؛ يمكن مراجعة العنوان والتصنيف ثم الحفظ.'
  } catch {
    statusMessage.value = 'تعذّر تحليل الصورة.'
  } finally {
    isExtracting.value = false
    input.value = ''
  }
}

const tabs = [
  { id: 'colors', label: 'الألوان' },
  { id: 'light', label: 'الإضاءة' },
  { id: 'mass', label: 'الكتل' }
]
const toolSets = {
  light: [{ id: 'natural', label: 'ضوء طبيعي' }, { id: 'artificial', label: 'ضوء صناعي' }],
  mass: [{ id: 'box', label: 'كتلة' }, { id: 'focal', label: 'نقطة الجذب' }, { id: 'path', label: 'الحركة' }]
}
const colorNames = { primary: 'سائد', secondary: 'ثانوي', accent: 'تركيز' }

const tab = studioTab
const tool = ref(toolSets[tab.value]?.[0].id ?? 'box')
const pixels = ref(null)

function openTab(id) {
  tab.value = id
  if (toolSets[id]) tool.value = toolSets[id][0].id
}

watch(
  () => current.value.image,
  async (src) => {
    pixels.value = null
    const data = await readPixels(src)
    if (current.value.image === src) pixels.value = data
  },
  { immediate: true }
)

const marks = computed(() => ({ boxes: [], focal: null, path: [], lights: [], ...current.value.annotations }))

// كائن جديد دائماً حتى لا تتغير اللقطة المحفوظة قبل الضغط على حفظ
function update(changes) {
  current.value.annotations = { ...marks.value, ...changes }
}

function undo() {
  const m = marks.value
  if (tab.value === 'light') update({ lights: m.lights.slice(0, -1) })
  else if (tool.value === 'box') update({ boxes: m.boxes.slice(0, -1) })
  else if (tool.value === 'path') update({ path: m.path.slice(0, -1) })
  else update({ focal: null })
}

function clearTab() {
  update(tab.value === 'light' ? { lights: [] } : { boxes: [], focal: null, path: [] })
}

const light = computed(() => current.value.light || (pixels.value ? analyzePixels(pixels.value).light : null))

const lightAdvice = computed(() => {
  if (!light.value) return ''
  const { brightness, contrast } = light.value
  if (brightness < 35) return 'الصورة معتمة. الاقتراح: مصدر ضوء إضافي أو التصوير بالنهار.'
  if (contrast === 'منخفض') return 'التباين منخفض فيبان المكان مسطحاً. الاقتراح: ضوء جانبي أو عنصر أغمق.'
  if (brightness > 75) return 'الصورة مضيئة جداً. هل ضاعت تفاصيل الخامات؟'
  return 'السطوع متوازن. أي زاوية تبقى معتمة؟'
})

const balance = computed(() => massBalance(marks.value.boxes, pixels.value))
const massAdvice = computed(() => {
  if (!balance.value) return ''
  const { left, right } = balance.value
  if (Math.abs(left - right) <= 15) return 'الوزن متقارب بين الجهتين. هل الاتزان متماثل أم لا؟'
  const heavy = left > right ? 'اليسار' : 'اليمين'
  const other = left > right ? 'اليمين' : 'اليسار'
  return `جهة ${heavy} أثقل. الاقتراح: عنصر أغمق أو أكبر جهة ${other}، إلا إذا كان الميل مقصوداً.`
})
</script>

<template>
  <main class="studio">
    <section class="card">
      <input ref="fileInputRef" type="file" accept="image/*" style="display: none;" @change="handleFileUpload" />

      <div class="source">
        <button type="button" class="btn-primary" :disabled="isExtracting" @click="fileInputRef.click()">
          {{ isExtracting ? 'جاري التحليل...' : '+ رفع صورة' }}
        </button>
        <span class="brand-sub">أو من العينات:</span>
        <button v-for="sample in samples" :key="sample.id" class="chip" @click="openInStudio(sample)">
          {{ sample.spaceType }}
        </button>
      </div>

      <ImageStage :key="current.id" :mode="tab" :tool="tool" :marks="marks" @change="update" />

      <div v-if="toolSets[tab]" class="toolbar">
        <button
          v-for="t in toolSets[tab]"
          :key="t.id"
          class="chip"
          :class="{ on: tool === t.id }"
          @click="tool = t.id"
        >
          {{ t.label }}
        </button>
        <span class="spacer"></span>
        <button class="link" @click="undo">تراجع</button>
        <button class="link" @click="clearTab">مسح</button>
      </div>
    </section>

    <aside class="card panel">
      <div class="tabs">
        <button v-for="t in tabs" :key="t.id" :class="{ on: tab === t.id }" @click="openTab(t.id)">
          {{ t.label }}
        </button>
      </div>

      <template v-if="tab === 'colors'">
        <div class="ratio-bar">
          <div v-for="(name, key) in colorNames" :key="key" :style="{ width: current.ratios[key] + '%', background: current.colors[key] }"></div>
        </div>
        <div v-for="(name, key) in colorNames" :key="key" class="row">
          <span><i class="swatch" :style="{ background: current.colors[key] }"></i>{{ name }} {{ current.ratios[key] }}%</span>
          <span dir="ltr">{{ current.colors[key] }}</span>
        </div>
        <ul v-if="!current.light" class="lesson-list">
          <li v-for="(n, i) in current.notes" :key="i">{{ n }}</li>
        </ul>
        <p v-else class="advice">أين يظهر لون التركيز؟ وهل يقود عينك لمكان مقصود؟</p>
      </template>

      <template v-else-if="tab === 'light'">
        <template v-if="light">
          <div class="row"><span>السطوع</span><strong>{{ light.brightness }}%</strong></div>
          <div class="meter"><div :style="{ width: light.brightness + '%' }"></div></div>
          <div class="row"><span>حرارة الألوان</span><strong>{{ light.temperature }}</strong></div>
          <div class="row"><span>التباين</span><strong>{{ light.contrast }}</strong></div>
          <p class="advice">{{ lightAdvice }}</p>
        </template>
        <p v-else class="brand-sub">تعذّرت قراءة إضاءة هذه الصورة حتى الآن.</p>
        <p class="brand-sub">اختيار نوع الضوء ثم الضغط على مكانه على الصورة. المحدد: {{ marks.lights.length }}</p>
        <p class="brand-sub">القيم من الصورة وليست قياساً لإضاءة الغرفة.</p>
      </template>

      <template v-else>
        <template v-if="balance">
          <div class="ratio-bar" dir="ltr">
            <div :style="{ width: balance.left + '%', background: 'var(--accent-warm)' }"></div>
            <div :style="{ width: balance.right + '%', background: 'var(--ink-slate)' }"></div>
          </div>
          <div class="row" dir="ltr"><span>يسار {{ balance.left }}%</span><span>يمين {{ balance.right }}%</span></div>
          <p class="advice">{{ massAdvice }}</p>
        </template>
        <p v-else class="brand-sub">السحب فوق الصورة حول كل قطعة أثاث كبيرة.</p>
      </template>

      <hr />
      <input v-model="current.title" class="inspector-input" aria-label="عنوان المساحة" placeholder="عنوان المساحة" />
      <select v-model="current.spaceType" class="inspector-input" aria-label="نوع الفراغ">
        <option>صالات</option>
        <option>غرف نوم</option>
        <option>مكاتب</option>
      </select>
      <textarea v-model="current.note" class="inspector-input" rows="3" aria-label="ملاحظتك" placeholder="الملاحظة الشخصية..."></textarea>
      <button class="btn-primary" :disabled="isExtracting" @click="saveToNotebook">حفظ في الدفتر</button>
      <p v-if="statusMessage" class="brand-sub" role="status">{{ statusMessage }}</p>
    </aside>
  </main>
</template>

<style scoped>
.studio { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 20px; align-items: start; }
@media (max-width: 860px) { .studio { grid-template-columns: minmax(0, 1fr); } }
.source, .toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.source { margin-bottom: 14px; }
.toolbar { margin-top: 12px; }
.spacer { flex: 1; }
.chip, .link, .tabs button { font-family: inherit; font-size: 0.9rem; cursor: pointer; color: var(--ink-slate); }
.chip { padding: 6px 12px; border-radius: 999px; border: 1px solid var(--border-soft); background: transparent; }
.chip.on { background: var(--ink-slate); border-color: var(--ink-slate); color: #faf8f4; }
.link { background: none; border: 0; text-decoration: underline; padding: 6px; }
.panel { display: flex; flex-direction: column; gap: 12px; }
.tabs { display: grid; grid-template-columns: repeat(3, 1fr); border-bottom: 1px solid var(--border-soft); }
.tabs button { background: none; border: 0; border-bottom: 3px solid transparent; padding: 10px 4px; font-weight: 700; }
.tabs button.on { border-bottom-color: var(--accent-warm); }
.row { display: flex; justify-content: space-between; align-items: center; }
.swatch { display: inline-block; width: 14px; height: 14px; border-radius: 4px; border: 1px solid var(--border-soft); margin-inline-end: 8px; vertical-align: middle; }
.meter { height: 8px; border-radius: 4px; background: var(--border-soft); overflow: hidden; }
.meter div { height: 100%; background: var(--ink-slate); }
.advice { margin: 0; padding: 12px; border-radius: 12px; background: var(--bg-linen); line-height: 1.8; }
.panel p.brand-sub { margin: 0; }
hr { width: 100%; border: 0; border-top: 1px solid var(--border-soft); }
textarea { resize: vertical; }
</style>
