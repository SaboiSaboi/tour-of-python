<script setup lang="ts">
const route = useRoute()
const id = `${route.params.track}/${route.params.slug}`
const challenge = await loadChallenge(id)

useHead({ title: `${challenge.meta.title} · Tour of Python` })
</script>

<template>
  <ChallengeView :challenge="challenge" :progress-key="`challenges/${id}`" />
</template>
