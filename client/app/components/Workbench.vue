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
  // Tries that don't pass show where people get stuck. Repo exercises only.
  const id = repoId(props.id)
  if (id && kind === 'test' && (result.kind !== 'test' || !result.report.loaded || result.report.passed !== result.report.total)) track('check-failed', id)
  emit('result', result, files.value)
}

// Cmd/Ctrl+Enter runs the program (or the tests when there's no program);
// Cmd/Ctrl+Shift+Enter checks against the tests.
const runShortcut = () => go(props.scriptFile ? 'script' : 'test')
const checkShortcut = () => go(props.testFile ? 'test' : 'script')
const mod = ref('Ctrl')
onMounted(() => (mod.value = modKey()))
const statusLabel = computed(
  () => ({ loading: 'Loading Python…', ready: 'Python 3.14 ready', running: 'Running…', failed: 'Python failed to load' })[status.value],
)

function reset() {
  files.value = { ...props.starter }
  clearDraft(props.id)
  outcome.value = null
}

defineExpose({ files })
</script>

<template>
  <div class="grid h-full min-h-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(220px,1fr)_minmax(150px,0.7fr)_auto] overflow-hidden rounded-lg border border-line bg-code">
    <div class="flex flex-wrap items-stretch justify-between border-b border-line bg-sunken">
      <div class="flex min-w-0 overflow-x-auto" role="tablist" aria-label="Files">
        <button
          v-for="t in tabs"
          :key="t.key"
          role="tab"
          :aria-selected="t.key === active?.key"
          class="relative flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border-r border-line px-3 font-mono text-[12px] transition-colors"
          :class="t.key === active?.key ? 'bg-code text-ink' : 'text-muted hover:text-ink'"
          @click="activeKey = t.key"
        >
          <span v-if="t.key === active?.key" class="absolute inset-x-0 top-0 h-0.5 bg-accent" />
          <span :class="{ italic: t.source !== 'edit' }">{{ t.label }}</span>
        </button>
      </div>
      <div class="flex items-center gap-1 px-1.5 py-1">
        <button v-if="running" class="btn h-7 px-2" @click="stop()"><AppIcon name="stop" :size="13" /> Stop</button>
        <button class="btn btn-quiet h-7 px-2" :disabled="running" title="Reset to the starter code" @click="reset">
          <AppIcon name="reset" :size="13" /> Reset
        </button>
        <button
          v-if="scriptFile"
          class="btn h-7 px-2.5"
          :class="{ 'btn-primary': !testFile }"
          :disabled="status !== 'ready'"
          :title="`Run (${mod} Enter)`"
          @click="go('script')"
        >
          <AppIcon name="play" :size="13" /> Run
        </button>
        <button
          v-if="testFile"
          class="btn btn-primary h-7 px-2.5"
          :disabled="status !== 'ready'"
          :title="`Check against the tests (${scriptFile ? `${mod} Shift Enter` : `${mod} Enter`})`"
          @click="go('test')"
        >
          <AppIcon name="check" :size="13" /> {{ scriptFile ? 'Check' : 'Run tests' }}
        </button>
      </div>
    </div>
    <div class="min-h-0">
      <CodeEditor v-model="text" :readonly="active?.source !== 'edit'" :label="active?.label" @run="runShortcut" @check="checkShortcut" />
    </div>
    <div class="min-h-0 border-t border-line">
      <PythonLoadError v-if="status === 'failed'" />
      <OutputPanel v-else :outcome="outcome" :running="running" />
    </div>
    <div class="flex items-center gap-3 border-t border-line bg-sunken px-3 py-1 font-mono text-[11px] text-muted" aria-live="polite">
      <span class="flex items-center gap-1.5" :class="{ 'text-bad': status === 'failed' }" :title="status === 'failed' ? loadError : ''">
        <span
          class="size-1.5 rounded-full"
          :class="{ 'bg-good': status === 'ready', 'animate-pulse bg-hl': status === 'loading' || status === 'running', 'bg-bad': status === 'failed' }"
        />
        {{ statusLabel }}
      </span>
      <span v-if="status === 'loading'" class="hidden sm:inline">about 10 MB the first time</span>
      <span class="ml-auto hidden items-center gap-3 sm:flex">
        <span v-if="scriptFile">{{ mod }}↵ run</span>
        <span v-if="testFile">{{ scriptFile ? `${mod}⇧↵` : `${mod}↵` }} check</span>
      </span>
    </div>
  </div>
</template>
