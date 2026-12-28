<script setup lang="ts">
import { EditorView, basicSetup } from 'codemirror'
import { EditorState, Compartment } from '@codemirror/state'
import { keymap } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { acceptCompletion } from '@codemirror/autocomplete'
import { python } from '@codemirror/lang-python'
import { oneDark } from '@codemirror/theme-one-dark'

const props = defineProps<{ modelValue: string; readonly?: boolean; label?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string]; run: []; check: [] }>()

// Not a .client component on purpose: Nuxt's client-only wrapper renders a
// placeholder first, so the element doesn't exist yet in onMounted. The app
// has ssr: false, so a plain component is already browser-only.
const host = ref<HTMLElement>()
let view: EditorView | null = null
const theme = new Compartment()
const editable = new Compartment()
const { isDark } = useTheme()

const themeFor = () => (isDark.value ? oneDark : [])
const editableFor = () => [EditorState.readOnly.of(Boolean(props.readonly)), EditorView.editable.of(!props.readonly)]

onMounted(() => {
  view = new EditorView({
    parent: host.value!,
    state: EditorState.create({
      doc: props.modelValue,
      extensions: [
        basicSetup,
        python(),
        keymap.of([
          // Tab takes the open autocomplete suggestion, else indents.
          { key: 'Tab', run: acceptCompletion },
          indentWithTab,
          { key: 'Mod-Shift-Enter', run: () => (emit('check'), true) },
          { key: 'Mod-Enter', run: () => (emit('run'), true) },
        ]),
        // Wrap long lines instead of running them off the edge: a learner
        // can't see code hidden past the right side, least of all on a phone.
        EditorView.lineWrapping,
        // Blend into the panel around it, in both themes, with room on the right.
        EditorView.theme({
          '&': { backgroundColor: 'var(--code-bg)' },
          '.cm-gutters': { backgroundColor: 'var(--code-bg)', border: 'none' },
          '.cm-content': { paddingRight: '12px' },
        }),
        theme.of(themeFor()),
        editable.of(editableFor()),
        EditorView.contentAttributes.of({ 'aria-label': props.label || 'Code editor' }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) emit('update:modelValue', u.state.doc.toString())
        }),
      ],
    }),
  })
})

// Replace the text when the parent switches file or resets the code.
watch(
  () => props.modelValue,
  (value) => {
    if (view && value !== view.state.doc.toString()) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } })
    }
  },
)
watch(
  () => props.readonly,
  () => view?.dispatch({ effects: editable.reconfigure(editableFor()) }),
)
watch(isDark, () => view?.dispatch({ effects: theme.reconfigure(themeFor()) }))

onBeforeUnmount(() => view?.destroy())
</script>

<template>
  <div ref="host" class="code-editor h-full overflow-hidden bg-code" :class="{ 'opacity-85': readonly }" />
</template>

<style scoped>
.code-editor :deep(.cm-editor) {
  height: 100%;
  font-size: 14px;
}
.code-editor :deep(.cm-scroller) {
  font-family: var(--font-mono);
}
.code-editor :deep(.cm-editor.cm-focused) {
  outline: none;
}
</style>
