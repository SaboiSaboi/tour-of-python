<script setup lang="ts">
// Counts down from the target time, then keeps counting into overtime.
const props = defineProps<{ minutes: number }>()
const started = Date.now()
const now = ref(Date.now())
const tick = setInterval(() => (now.value = Date.now()), 1000)
onBeforeUnmount(() => clearInterval(tick))

const left = computed(() => props.minutes * 60 - Math.floor((now.value - started) / 1000))
const label = computed(() => {
  const s = Math.abs(left.value)
  const text = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  return left.value >= 0 ? text : `+${text}`
})
const elapsedMinutes = () => Math.round((Date.now() - started) / 60000)
defineExpose({ elapsedMinutes })
</script>

<template>
  <span
    class="tabular rounded-md px-2 py-0.5 font-mono font-bold"
    :class="left < 0 ? 'bg-bad-soft text-bad' : 'bg-accent-soft'"
    role="timer"
    >{{ label }}</span
  >
</template>
