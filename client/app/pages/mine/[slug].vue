<script setup lang="ts">
const route = useRoute()
const slug = String(route.params.slug)
const { get, remove } = useMyChallenges()
const item = get(slug)

function del() {
  remove(slug)
  navigateTo('/mine')
}

useHead({ title: `${item?.challenge.meta.title ?? 'Not found'} · Tour of Python` })
</script>

<template>
  <div v-if="!item" class="page">
    <h1 class="text-2xl font-bold">Not in this browser</h1>
    <p class="mt-2 text-muted">Your challenges are saved in the browser you made them in. This one isn't here.</p>
    <NuxtLink to="/mine" class="btn mt-4">My challenges</NuxtLink>
  </div>
  <ChallengeView v-else :key="slug" :challenge="item.challenge" :progress-key="`mine/${slug}`" back-to="/mine" back-label="My challenges">
    <template #actions>
      <ShareActions :challenge="item.challenge" />
      <NuxtLink :to="`/create?edit=${slug}`" class="btn btn-quiet"><AppIcon name="edit" :size="14" /> Edit</NuxtLink>
      <button class="btn btn-quiet" @click="del"><AppIcon name="trash" :size="14" /> Delete</button>
    </template>
    <template #banner>
      <p v-if="!item.verified" class="callout mb-4">
        This challenge hasn't been checked. Open it in the builder to check that the starter fails and the solution passes.
      </p>
    </template>
  </ChallengeView>
</template>
