<script setup lang="ts">
defineProps<{ level: number }>()
</script>

<template>
  <span class="inline-flex items-center gap-0.5" :title="`Difficulty ${level} of 3`" role="img" :aria-label="`Difficulty ${level} of 3`">
    <span v-for="i in 3" :key="i" class="size-1.5 rounded-full" :class="i <= level ? 'bg-ink' : 'bg-line'" />
  </span>
</template>
