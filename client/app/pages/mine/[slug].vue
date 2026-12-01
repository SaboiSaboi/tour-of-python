<script setup lang="ts">
const route = useRoute()
const slug = String(route.params.slug)
const { get, remove } = useMyChallenges()
const item = get(slug)

// Practice interviews run as rounds: ?round=1&of=3&next=b,c&interview=1
const round = Number(route.query.round) || 0
const of = Number(route.query.of) || 0
const nextSlugs = typeof route.query.next === 'string' && route.query.next ? route.query.next.split(',') : []
const inRounds = round > 0 && of > 0
const passed = ref(false)

function nextRound() {
  const [next, ...rest] = nextSlugs
  if (!next) return navigateTo('/interview')
  navigateTo({ path: `/mine/${next}`, query: { round: String(round + 1), of: String(of), next: rest.join(','), interview: '1' } })
}

function del() {
  remove(slug)
  navigateTo('/mine')
}

useHead({ title: `${inRounds ? `Round ${round} of ${of}: ` : ''}${item?.challenge.meta.title ?? 'Not found'} · Tour of Python` })
</script>

<template>
  <div v-if="!item" class="page">
    <h1 class="text-2xl font-bold">Not in this browser</h1>
    <p class="mt-2 text-muted">Your challenges are saved in the browser you made them in. This one isn't here.</p>
    <NuxtLink to="/mine" class="btn mt-4">My challenges</NuxtLink>
  </div>
  <ChallengeView
    v-else
    :key="slug"
    :challenge="item.challenge"
    :progress-key="`mine/${slug}`"
    :start-in-interview="route.query.interview === '1'"
    :back-to="inRounds ? '/interview' : '/mine'"
    :back-label="inRounds ? 'Practice interview' : 'My challenges'"
    @passed="passed = true"
  >
    <template #actions>
      <template v-if="!inRounds">
        <ShareActions :challenge="item.challenge" />
        <NuxtLink :to="`/create?edit=${slug}`" class="btn btn-quiet"><AppIcon name="edit" :size="14" /> Edit</NuxtLink>
        <button class="btn btn-quiet" @click="del"><AppIcon name="trash" :size="14" /> Delete</button>
      </template>
    </template>
    <template #banner>
      <div v-if="inRounds" class="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-sunken px-3 py-2.5">
        <span class="tabular text-sm font-semibold">Round {{ round }} of {{ of }}</span>
        <button class="btn" :class="{ 'btn-primary': passed }" @click="nextRound">
          {{ nextSlugs.length ? (passed ? 'Next round' : 'Skip to the next round') : 'Finish the interview' }}
          <AppIcon name="arrow-right" :size="14" />
        </button>
      </div>
      <p v-else-if="!item.verified" class="callout mb-4">
        This challenge hasn't been checked. Open it in the builder to check that the starter fails and the solution passes.
      </p>
    </template>
  </ChallengeView>
</template>
