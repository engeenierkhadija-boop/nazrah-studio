<script setup>
import { ref, computed } from 'vue'
import { current } from '../store.js'

// mode: colors | light | mass
const props = defineProps({ mode: String, tool: String, marks: Object })
const emit = defineEmits(['change'])

const start = ref(null)
const draft = ref(null)
const points = computed(() => props.marks.path.map((p) => `${p.x * 100},${p.y * 100}`).join(' '))

function position(e) {
  const r = e.currentTarget.getBoundingClientRect()
  const limit = (v) => Math.max(0, Math.min(1, v))
  return { x: limit((e.clientX - r.left) / r.width), y: limit((e.clientY - r.top) / r.height) }
}

function onDown(e) {
  if (props.mode === 'colors') return
  const p = position(e)
  if (props.mode === 'light') return emit('change', { lights: [...props.marks.lights, { ...p, type: props.tool }] })
  if (props.tool === 'focal') return emit('change', { focal: p })
  if (props.tool === 'path') return emit('change', { path: [...props.marks.path, p] })
  e.currentTarget.setPointerCapture(e.pointerId)
  start.value = p
}

function onMove(e) {
  if (!start.value) return
  const p = position(e)
  draft.value = {
    x: Math.min(start.value.x, p.x),
    y: Math.min(start.value.y, p.y),
    w: Math.abs(p.x - start.value.x),
    h: Math.abs(p.y - start.value.y)
  }
}

function onUp() {
  if (draft.value && draft.value.w > 0.03 && draft.value.h > 0.03) {
    emit('change', { boxes: [...props.marks.boxes, draft.value] })
  }
  cancel()
}

function cancel() {
  start.value = null
  draft.value = null
}

const percent = (v) => v * 100 + '%'
const boxStyle = (b) => ({ left: percent(b.x), top: percent(b.y), width: percent(b.w), height: percent(b.h) })
const pointStyle = (p) => ({ left: percent(p.x), top: percent(p.y) })
</script>

<template>
  <div class="frame">
    <div
      class="stage"
      :class="{ drawing: mode !== 'colors' }"
      dir="ltr"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="cancel"
    >
      <img :src="current.image" :alt="current.title" draggable="false" />

      <template v-if="mode === 'mass'">
        <div v-for="(b, i) in marks.boxes" :key="i" class="box" :style="boxStyle(b)"></div>
        <div v-if="draft" class="box" :style="boxStyle(draft)"></div>
        <div class="axis"></div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline :points="points" /></svg>
        <div v-for="(p, i) in marks.path" :key="'p' + i" class="dot step" :style="pointStyle(p)"></div>
        <div v-if="marks.focal" class="dot focal" :style="pointStyle(marks.focal)"></div>
      </template>

      <template v-if="mode === 'light'">
        <div v-for="(l, i) in marks.lights" :key="i" class="dot light" :class="l.type" :style="pointStyle(l)">
          {{ i + 1 }}
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.frame { display: flex; justify-content: center; background: var(--bg-linen); border-radius: 14px; overflow: hidden; }
.stage { position: relative; width: fit-content; max-width: 100%; user-select: none; }
.stage.drawing { cursor: crosshair; touch-action: none; }
.stage img { display: block; max-width: 100%; max-height: 62vh; pointer-events: none; }
svg { position: absolute; inset: 0; width: 100%; height: 100%; }
polyline { fill: none; stroke: #fff; stroke-width: 3; stroke-dasharray: 6 6; vector-effect: non-scaling-stroke; filter: drop-shadow(0 0 2px #000); }
.box { position: absolute; border: 2px dashed #fff; background: rgba(53, 73, 94, 0.3); }
.axis { position: absolute; top: 0; bottom: 0; left: 50%; border-left: 2px solid #8a2e1f; }
.dot { position: absolute; transform: translate(-50%, -50%); border-radius: 50%; }
.step { width: 10px; height: 10px; background: #fff; border: 2px solid var(--ink-slate); }
.focal { width: 22px; height: 22px; border: 4px solid #fff; background: #8a2e1f; box-shadow: 0 0 4px #000; }
.light { width: 28px; height: 28px; display: grid; place-items: center; font-weight: 800; border: 2px solid #fff; box-shadow: 0 0 0 8px rgba(255, 255, 255, 0.3); }
.light.natural { background: #cfe6ff; color: #1f2a36; }
.light.artificial { background: #ffc766; color: #1f2a36; }
</style>
