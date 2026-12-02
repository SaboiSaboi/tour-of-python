<script setup lang="ts">
// Shown wherever Python is needed and it couldn't start, so the learner knows
// why and can try again instead of facing a dead editor.
const { status, failReason, retry } = usePython()

const advice = computed(
  () =>
    ({
      network:
        'Python downloads about 10 MB from cdn.jsdelivr.net the first time. A dropped connection, or a network, filter or ad blocker that blocks that site, stops it.',
      memory: 'Your browser ran out of memory starting Python. Close a few tabs or apps, then try again.',
      unsupported: "This browser can't run WebAssembly, which Python here needs. Try a recent Chrome, Firefox, Safari or Edge.",
      other: 'Something stopped Python from starting. Reloading the page often fixes it.',
    })[failReason.value || 'other'],
)
</script>

<template>
  <div v-if="status === 'failed'" role="alert" class="m-3 rounded-lg border border-line bg-panel p-3 text-sm">
    <p class="flex items-center gap-1.5 font-semibold text-bad"><AppIcon name="alert" :size="14" /> Python couldn't load</p>
    <p class="mt-1 text-muted">{{ advice }}</p>
    <button v-if="failReason !== 'unsupported'" class="btn btn-primary mt-2.5" @click="retry"><AppIcon name="reset" :size="13" /> Try again</button>
  </div>
</template>
