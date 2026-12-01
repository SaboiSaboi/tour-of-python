<script setup lang="ts">
const { list, remove } = useMyChallenges()
const { isDone } = useProgress()
const originLabel = { built: 'You built it', shared: 'From a link', interview: 'Practice interview' } as Record<string, string>
useHead({ title: 'My challenges · Tour of Python' })
</script>

<template>
  <div class="page">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-3xl font-bold tracking-tight">My challenges</h1>
        <p class="mt-2 max-w-[62ch] text-muted">
          Challenges you built, opened from a link, or got in a practice interview. They live in this browser only. Share one as a link, or
          download it to send to the repo.
        </p>
      </div>
      <div class="flex gap-2">
        <NuxtLink to="/create" class="btn btn-primary"><AppIcon name="plus" :size="14" /> Build one</NuxtLink>
        <NuxtLink to="/interview" class="btn"><AppIcon name="briefcase" :size="14" /> Practice interview</NuxtLink>
      </div>
    </div>

    <div v-if="!list.length" class="mt-10 rounded-xl border border-dashed border-line px-6 py-10 text-center">
      <p class="font-semibold">Nothing here yet.</p>
      <p class="mt-1 text-sm text-muted">Build a challenge, or paste a job description into a practice interview to get rounds made for you.</p>
    </div>

    <ul v-else class="mt-8 grid gap-2">
      <li v-for="item in list" :key="item.slug" class="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line bg-panel px-4 py-3">
        <NuxtLink :to="`/mine/${item.slug}`" class="min-w-0 flex-1 text-ink no-underline">
          <span class="flex items-center gap-1.5 font-semibold hover:text-accent">
            <AppIcon v-if="isDone(`mine/${item.slug}`)" name="check" class="text-good" />
            {{ item.challenge.meta.title }}
          </span>
          <span class="mt-0.5 flex flex-wrap items-center gap-x-3 text-[13px] text-muted">
            <span class="capitalize">{{ item.challenge.track }}</span>
            <DifficultyDots :level="item.challenge.meta.difficulty ?? 1" />
            <span>{{ originLabel[item.origin] ?? 'Saved' }}</span>
            <span v-if="item.verified" class="inline-flex items-center gap-1 text-good"><AppIcon name="check" :size="12" /> Checked</span>
            <span v-else class="inline-flex items-center gap-1"><AppIcon name="alert" :size="12" /> Not checked</span>
          </span>
        </NuxtLink>
        <span class="flex flex-wrap gap-1">
          <ShareActions :challenge="item.challenge" />
          <NuxtLink :to="`/create?edit=${item.slug}`" class="btn btn-quiet"><AppIcon name="edit" :size="14" /> Edit</NuxtLink>
          <button class="btn btn-quiet" :aria-label="`Delete ${item.challenge.meta.title}`" @click="remove(item.slug)">
            <AppIcon name="trash" :size="14" />
          </button>
        </span>
      </li>
    </ul>
  </div>
  <SiteFooter />
</template>
