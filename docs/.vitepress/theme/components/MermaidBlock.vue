<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{
  code: string
}>()

const { isDark } = useData()
const svgContent = ref('')
const renderError = ref('')
let renderSeq = 0

async function renderDiagram() {
  const source = decodeURIComponent(props.code || '').trim()
  if (!source) return

  renderSeq += 1
  const id = `sq-mermaid-${Date.now()}-${renderSeq}`

  try {
    const { default: mermaid } = await import('mermaid')
    mermaid.initialize({
      startOnLoad: false,
      theme: isDark.value ? 'dark' : 'default',
      securityLevel: 'loose',
      fontFamily: 'inherit'
    })
    const { svg } = await mermaid.render(id, source)
    svgContent.value = svg
    renderError.value = ''
  } catch (err) {
    renderError.value = err instanceof Error ? err.message : 'Mermaid 图表渲染失败'
    svgContent.value = ''
  }
}

onMounted(() => {
  renderDiagram()
})

watch(isDark, () => {
  renderDiagram()
})

watch(() => props.code, () => {
  renderDiagram()
})
</script>

<template>
  <div class="sq-mermaid-wrapper">
    <div v-if="svgContent" class="sq-mermaid-svg" v-html="svgContent" />
    <div v-else-if="renderError" class="sq-mermaid-error">
      <div class="sq-mermaid-error-title">图表渲染失败：{{ renderError }}</div>
      <pre><code>{{ decodeURIComponent(props.code) }}</code></pre>
    </div>
    <div v-else class="sq-mermaid-loading">图表加载中…</div>
  </div>
</template>

<style scoped>
.sq-mermaid-wrapper {
  margin: 24px 0;
  padding: 20px;
  background: var(--sq-surface);
  border: 1px solid var(--sq-border);
  border-radius: 12px;
  overflow-x: auto;
  box-shadow: var(--sq-shadow-sm);
}

.sq-mermaid-svg {
  display: flex;
  justify-content: center;
  min-width: 0;
}

.sq-mermaid-svg :deep(svg) {
  max-width: 100%;
  height: auto;
}

.sq-mermaid-loading {
  text-align: center;
  font-size: 0.88rem;
  color: var(--sq-text-3);
  padding: 12px 0;
}

.sq-mermaid-error-title {
  color: #ef4444;
  font-size: 0.88rem;
  font-weight: 600;
  margin-bottom: 8px;
}

.sq-mermaid-error pre {
  margin: 0;
  padding: 12px;
  border-radius: 8px;
  background: var(--sq-surface-muted);
  overflow-x: auto;
  font-size: 0.82rem;
}
</style>
