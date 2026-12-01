<script setup lang="ts">
import type { ContentIndex } from '~/composables/types'

// Cmd/Ctrl+K anywhere opens it. Type to filter, arrows to move, Enter to go.
const { open, hide, toggle } = usePalette()
const { isDone } = useProgress()
const { list: mine } = useMyChallenges()
const { choice, setTheme } = useTheme()

type Item = { id: string; group: string; title: string; hint: string; done?: boolean; run: () => void }

const index = ref<ContentIndex | null>(null)
watch(open, async (isOpen) => {
  if (!isOpen) return
  query.value = ''
  active.value = 0
  index.value ??= await loadIndex()
  await nextTick()
  input.value?.focus()
})

const go = (to: string) => () => navigateTo(to)
const items = computed<Item[]>(() => {
  const list: Item[] = [
    { id: 'p:home', group: 'Go to', title: 'Home', hint: '/', run: go('/') },
    { id: 'p:tour', group: 'Go to', title: 'The tour', hint: '/tour', run: go('/tour') },
    { id: 'p:challenges', group: 'Go to', title: 'Challenges', hint: '/challenges', run: go('/challenges') },
    { id: 'p:interview', group: 'Go to', title: 'Practice interview', hint: '/interview', run: go('/interview') },
    { id: 'p:create', group: 'Go to', title: 'Build a challenge', hint: '/create', run: go('/create') },
    { id: 'p:mine', group: 'Go to', title: 'My challenges', hint: '/mine', run: go('/mine') },
    { id: 'p:about', group: 'Go to', title: 'About', hint: '/about', run: go('/about') },
    {
      id: 'a:theme',
      group: 'Actions',
      title: `Theme: switch to ${choice.value === 'dark' ? 'light' : 'dark'}`,
      hint: 'theme',
      run: () => setTheme(choice.value === 'dark' ? 'light' : 'dark'),
    },
    { id: 'a:system', group: 'Actions', title: 'Theme: follow the system', hint: 'theme', run: () => setTheme('system') },
  ]
  for (const c of index.value?.tour ?? []) {
    for (const l of c.lessons) {
      list.push({ id: `t:${l.id}`, group: 'Lessons', title: l.title, hint: c.title, done: isDone(`tour/${l.id}`), run: go(`/tour/${l.id}`) })
    }
  }
  for (const t of index.value?.challenges ?? []) {
    for (const c of t.items) {
      list.push({ id: `c:${c.id}`, group: 'Challenges', title: c.title, hint: t.title, done: isDone(`challenges/${c.id}`), run: go(`/challenges/${c.id}`) })
    }
  }
  for (const m of mine.value) {
    list.push({ id: `m:${m.slug}`, group: 'My challenges', title: m.challenge.meta.title, hint: m.challenge.track, run: go(`/mine/${m.slug}`) })
  }
  return list
})

const query = ref('')
const active = ref(0)
const input = ref<HTMLInputElement>()
const listEl = ref<HTMLElement>()

const results = computed(() => {
  const q = query.value.trim()
  if (!q) return items.value.filter((i) => i.group === 'Go to' || i.group === 'Actions')
  return items.value
    .map((item) => ({ item, score: fuzzyScore(q, `${item.title} ${item.hint}`) }))
    .filter((r): r is { item: Item; score: number } => r.score !== null)
    .sort((a, b) => a.score - b.score)
    .slice(0, 40)
    .map((r) => r.item)
})
watch(query, () => (active.value = 0))

function choose(item: Item | undefined) {
  if (!item) return
  hide()
  item.run()
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') active.value = Math.min(active.value + 1, results.value.length - 1)
  else if (e.key === 'ArrowUp') active.value = Math.max(active.value - 1, 0)
  else if (e.key === 'Enter') choose(results.value[active.value])
  else if (e.key === 'Escape') hide()
  else return
  e.preventDefault()
  nextTick(() => listEl.value?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }))
}

function onGlobalKey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    toggle()
  } else if (e.key === '/' && !open.value && !isTyping(e)) {
    e.preventDefault()
    toggle()
  }
}
onMounted(() => window.addEventListener('keydown', onGlobalKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onGlobalKey))
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-[2px]" @mousedown.self="hide">
      <div
        class="w-full max-w-xl overflow-hidden rounded-xl border border-line bg-panel shadow-[0_24px_64px_-12px_rgb(0_0_0/0.5)]"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
      >
        <div class="flex items-center gap-2 border-b border-line px-3">
          <AppIcon name="search" class="text-muted" />
          <input
            ref="input"
            v-model="query"
            class="h-12 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
            placeholder="Jump to a lesson, challenge or page…"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            :aria-activedescendant="results[active] ? `pal-${results[active]!.id}` : undefined"
            @keydown="onKey"
          />
          <span class="kbd">esc</span>
        </div>
        <ul id="palette-list" ref="listEl" class="max-h-[50vh] overflow-auto p-1.5" role="listbox">
          <li v-if="!results.length" class="px-3 py-6 text-center text-sm text-muted">Nothing matches "{{ query }}".</li>
          <template v-for="(r, i) in results" :key="r.id">
            <li v-if="i === 0 || results[i - 1]!.group !== r.group" class="px-2.5 pt-2 pb-1 font-mono text-[11px] text-muted" role="presentation">
              {{ r.group }}
            </li>
            <li
              :id="`pal-${r.id}`"
              role="option"
              :aria-selected="i === active"
              class="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm"
              :class="i === active ? 'bg-accent-soft text-ink' : 'text-ink'"
              @mousemove="active = i"
              @click="choose(r)"
            >
              <AppIcon v-if="r.done" name="check" :size="14" class="text-good" />
              <span v-else class="size-3.5 shrink-0" />
              <span class="min-w-0 flex-1 truncate">{{ r.title }}</span>
              <span class="shrink-0 truncate font-mono text-xs text-muted">{{ r.hint }}</span>
            </li>
          </template>
        </ul>
        <div class="flex items-center gap-4 border-t border-line px-3 py-2 text-xs text-muted">
          <span class="flex items-center gap-1"><span class="kbd">↑</span><span class="kbd">↓</span> move</span>
          <span class="flex items-center gap-1"><span class="kbd">↵</span> open</span>
          <span class="ml-auto flex items-center gap-1"><span class="kbd">/</span> or <span class="kbd">{{ modKey() }} K</span> anywhere</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>
