<script setup lang="ts">
import type { RunOutcome } from '~/composables/types'

defineProps<{ outcome: RunOutcome | null; running: boolean }>()
</script>

<template>
  <div class="h-full overflow-auto rounded-lg border border-line bg-panel px-3.5 py-3 text-sm" aria-live="polite">
    <p v-if="running" class="text-muted">Running…</p>
    <p v-else-if="!outcome" class="text-muted">Output appears here. Ctrl/Cmd + Enter runs.</p>

    <p v-else-if="outcome.kind === 'stopped'" class="text-bad">{{ outcome.message }}</p>

    <template v-else-if="outcome.kind === 'script'">
      <pre v-if="outcome.report.output" class="out">{{ outcome.report.output }}</pre>
      <template v-if="!outcome.report.ok">
        <pre class="out text-bad">{{ outcome.report.error }}</pre>
        <p v-if="outcome.report.hint" class="callout my-2">{{ outcome.report.hint }}</p>
      </template>
      <p v-else-if="!outcome.report.output" class="text-muted">Ran with no output.</p>
    </template>

    <template v-else>
      <template v-if="!outcome.report.loaded">
        <p class="text-bad">The code crashed before any test ran. Read the last line first, then the line above it.</p>
        <pre class="out text-bad">{{ outcome.report.error }}</pre>
        <p v-if="outcome.report.hint" class="callout my-2">{{ outcome.report.hint }}</p>
      </template>
      <template v-else>
        <p
          class="mb-2 flex items-center gap-1.5 font-semibold"
          :class="outcome.report.passed === outcome.report.total ? 'text-good' : 'text-bad'"
        >
          <AppIcon v-if="outcome.report.passed === outcome.report.total" name="check" />
          {{ outcome.report.passed }} of {{ outcome.report.total }} tests passed
        </p>
        <ul>
          <li v-for="t in outcome.report.tests" :key="t.name" class="border-b border-line py-1 last:border-b-0">
            <div class="flex items-baseline gap-2">
              <span class="w-11 font-mono text-xs font-bold" :class="t.passed ? 'text-good' : 'text-bad'">
                {{ t.passed ? 'PASS' : 'FAIL' }}
              </span>
              <code class="font-mono text-[13px]">{{ t.name }}</code>
              <span class="tabular ml-auto text-xs text-muted">{{ t.seconds }}s</span>
            </div>
            <pre v-if="t.output" class="out text-muted">{{ t.output }}</pre>
            <template v-if="!t.passed">
              <pre class="out text-bad">{{ t.error }}</pre>
              <p v-if="t.hint" class="callout my-2">{{ t.hint }}</p>
            </template>
          </li>
        </ul>
      </template>
    </template>
  </div>
</template>

<style scoped>
.out {
  margin: 6px 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: var(--font-mono);
  font-size: 13px;
}
</style>
