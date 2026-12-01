<script setup lang="ts">
import type { Files, RunOutcome } from '~/composables/types'

const props = defineProps<{
  id: string
  starter: Files
  readonlyFiles?: Files
  testFile?: string | null
  scriptFile?: string | null
  solution?: Files
  showSolution?: boolean
}>()
const emit = defineEmits<{ result: [outcome: RunOutcome, files: Files] }>()

const { status, loadError, run, stop } = usePython()

const files = ref<Files>({ ...props.starter, ...loadDraft<Files>(props.id, {}) })
// Drop draft entries for files the exercise no longer has.
for (const name of Object.keys(files.value)) if (!(name in props.starter)) delete files.value[name]

type Tab = { key: string; label: string; name: string; source: 'edit' | 'readonly' | 'solution' }
const tabs = computed<Tab[]>(() => [
  ...Object.keys(props.starter).map((name) => ({ key: `e:${name}`, label: name, name, source: 'edit' as const })),
  ...Object.keys(props.readonlyFiles || {}).map((name) => ({ key: `r:${name}`, label: `${name} (read-only)`, name, source: 'readonly' as const })),
  ...(props.showSolution
    ? Object.keys(props.solution || {}).map((name) => ({ key: `s:${name}`, label: `solution: ${name}`, name, source: 'solution' as const }))
    : []),
])
const activeKey = ref(tabs.value[0]?.key || '')
const active = computed(() => tabs.value.find((t) => t.key === activeKey.value) || tabs.value[0])
watch(tabs, (list) => {
  if (!list.some((t) => t.key === activeKey.value)) activeKey.value = list[0]?.key || ''
})

const text = computed({
  get: () => {
    const t = active.value
    if (!t) return ''
    if (t.source === 'edit') return files.value[t.name] ?? ''
    if (t.source === 'readonly') return props.readonlyFiles?.[t.name] ?? ''
    return props.solution?.[t.name] ?? ''
  },
  set: (value: string) => {
    const t = active.value
    if (t?.source !== 'edit') return
    files.value = { ...files.value, [t.name]: value }
    saveDraft(props.id, files.value)
  },
})

const outcome = ref<RunOutcome | null>(null)
const running = computed(() => status.value === 'running')

async function go(kind: 'test' | 'script') {
  const entry = kind === 'test' ? props.testFile : props.scriptFile
  if (!entry || running.value) return
  outcome.value = null
  const all = { ...(props.readonlyFiles || {}), ...files.value }
  const result = await run(kind, all, entry)
  outcome.value = result
  emit('result', result, files.value)
}

const primary = () => go(props.testFile ? 'test' : 'script')

function reset() {
  files.value = { ...props.starter }
  clearDraft(props.id)
  outcome.value = null
}

defineExpose({ files })
</script>

<template>
  <div class="grid h-full min-h-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(240px,1fr)_minmax(160px,0.7fr)] gap-2">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-wrap items-center gap-1" role="tablist" aria-label="Files">
        <button
          v-for="t in tabs"
          :key="t.key"
          role="tab"
          :aria-selected="t.key === active?.key"
          class="cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[13px] transition-colors"
          :class="[
            t.key === active?.key ? 'border-accent bg-accent-soft text-ink' : 'border-line text-muted hover:text-ink',
            { 'border-dashed': t.source === 'solution' },
          ]"
          @click="activeKey = t.key"
        >
          {{ t.label }}
        </button>
      </div>
      <div class="flex flex-wrap items-center gap-1">
        <span v-if="status === 'loading'" class="text-[13px] text-muted">Loading Python… (about 10 MB the first time)</span>
        <span v-else-if="status === 'failed'" class="text-[13px] text-bad" :title="loadError">Python failed to load</span>
        <button v-if="running" class="btn" @click="stop()"><AppIcon name="stop" :size="14" /> Stop</button>
        <button class="btn btn-quiet" :disabled="running" title="Reset to the starter code" @click="reset">
          <AppIcon name="reset" :size="14" /> Reset
        </button>
        <button v-if="scriptFile" class="btn" :class="{ 'btn-primary': !testFile }" :disabled="status !== 'ready'" @click="go('script')">
          <AppIcon name="play" :size="14" /> Run
        </button>
        <button v-if="testFile" class="btn btn-primary" :disabled="status !== 'ready'" @click="go('test')">
          <AppIcon name="check" :size="14" /> {{ scriptFile ? 'Check' : 'Run tests' }}
        </button>
      </div>
    </div>
    <div class="min-h-0">
      <CodeEditor v-model="text" :readonly="active?.source !== 'edit'" :label="active?.label" @run="primary" />
    </div>
    <div class="min-h-0">
      <OutputPanel :outcome="outcome" :running="running" />
    </div>
  </div>
</template>
