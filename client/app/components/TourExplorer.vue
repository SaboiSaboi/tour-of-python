<script setup lang="ts">
import type { ContentIndex } from '~/composables/types'

// The tour as a file tree, like an editor's explorer. The current chapter is
// open; the others fold. Status: done, you are here, or not yet.
const props = defineProps<{ index: ContentIndex; currentId: string }>()
const emit = defineEmits<{ navigate: [] }>()
const { isDone } = useProgress()

const currentChapter = computed(() => props.currentId.split('/')[0])
const openChapters = ref(new Set<string>(currentChapter.value ? [currentChapter.value] : []))
watch(currentChapter, (c) => c && openChapters.value.add(c))
const toggle = (id: string) => {
  const next = new Set(openChapters.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  openChapters.value = next
}

const root = ref<HTMLElement>()
onMounted(() => root.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'center' }))
</script>

<template>
  <nav ref="root" class="h-full overflow-auto py-2 text-[13px]" aria-label="Tour contents">
    <div class="flex items-center justify-between pr-3 pl-4 pb-2">
      <NuxtLink to="/tour" class="font-mono text-[11px] font-semibold tracking-wide text-muted no-underline hover:text-ink">EXPLORER</NuxtLink>
      <slot name="actions" />
    </div>
    <ul>
      <li v-for="(c, i) in index.tour" :key="c.id">
        <button
          class="flex w-full cursor-pointer items-center gap-1 px-3 py-1 text-left text-ink hover:bg-sunken"
          :aria-expanded="openChapters.has(c.id)"
          @click="toggle(c.id)"
        >
          <AppIcon :name="openChapters.has(c.id) ? 'chevron-down' : 'chevron-right'" :size="13" class="text-muted" />
          <span class="tabular w-5 font-mono text-[11px] text-muted">{{ String(i + 1).padStart(2, '0') }}</span>
          <span class="min-w-0 flex-1 truncate font-medium">{{ c.title }}</span>
          <span class="tabular font-mono text-[11px] text-muted">
            {{ c.lessons.filter((l) => isDone(`tour/${l.id}`)).length }}/{{ c.lessons.length }}
          </span>
        </button>
        <ul v-if="openChapters.has(c.id)">
          <li v-for="l in c.lessons" :key="l.id">
            <NuxtLink
              :to="`/tour/${l.id}`"
              :aria-current="l.id === currentId ? 'page' : undefined"
              class="flex items-center gap-2 py-1 pr-3 pl-10 no-underline"
              :class="l.id === currentId ? 'bg-accent-soft text-ink' : 'text-muted hover:bg-sunken hover:text-ink'"
              @click="emit('navigate')"
            >
              <AppIcon v-if="isDone(`tour/${l.id}`)" name="check" :size="12" class="text-good" />
              <span v-else class="mx-[3px] size-1.5 shrink-0 rounded-full" :class="l.id === currentId ? 'bg-hl' : 'bg-line'" />
              <span class="min-w-0 flex-1 truncate">{{ l.title.replace(/^Exercise:\s*/, '') }}</span>
              <span v-if="l.exercise" class="font-mono text-[10px] text-hl" title="Exercise with tests">ex</span>
            </NuxtLink>
          </li>
        </ul>
      </li>
    </ul>
  </nav>
</template>
