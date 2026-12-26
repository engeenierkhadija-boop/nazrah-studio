import { ref, watch } from 'vue'
import { samples } from './data/samples.js'

const STORAGE_KEY = 'nazrah_notebook_v1'
const clone = (item) => ({ ...item, notes: [...item.notes] })

function loadNotebook() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (Array.isArray(parsed)) return parsed
  } catch {
    // تجاهل أي بيانات تالفة في التخزين المحلي
  }
  return [clone(samples[0])]
}

export const page = ref('home') // home | studio | notebook | auth
export const authMode = ref('login')
export const current = ref(clone(samples[0]))
export const notebookItems = ref(loadNotebook())
export const statusMessage = ref('')
export const studioTab = ref('colors')

watch(
  notebookItems,
  (items) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      statusMessage.value = 'التخزين ممتلئ؛ بقيت اللقطة في الجلسة الحالية فقط.'
    }
  },
  { deep: true }
)

export function goTo(target) {
  statusMessage.value = ''
  if (target === 'login' || target === 'signup') {
    authMode.value = target
    page.value = 'auth'
  } else {
    page.value = target
  }
}

export function openInStudio(item) {
  current.value = clone(item)
  goTo('studio')
}

export function saveToNotebook() {
  const copy = clone(current.value)
  const i = notebookItems.value.findIndex((item) => item.id === copy.id)
  if (i === -1) notebookItems.value.unshift(copy)
  else notebookItems.value[i] = copy
  statusMessage.value = 'تم الحفظ في الدفتر.'
}

export const lastDeleted = ref(null) // { item, index }
let undoTimer

export function removeFromNotebook(id) {
  const index = notebookItems.value.findIndex((item) => item.id === id)
  if (index === -1) return
  const [item] = notebookItems.value.splice(index, 1)
  lastDeleted.value = { item, index }
  clearTimeout(undoTimer)
  undoTimer = setTimeout(() => (lastDeleted.value = null), 8000)
}

export function undoDelete() {
  if (!lastDeleted.value) return
  const { item, index } = lastDeleted.value
  if (!notebookItems.value.some((i) => i.id === item.id)) notebookItems.value.splice(index, 0, item)
  lastDeleted.value = null
  clearTimeout(undoTimer)
}
