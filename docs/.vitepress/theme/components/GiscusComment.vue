<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useData, useRoute } from 'vitepress'
import { siteConfig } from '../../data/site'

const { frontmatter, isDark } = useData()
const route = useRoute()
const container = ref<HTMLElement | null>(null)

const shouldRender = computed(() => {
  const isPost = route.path.includes('/posts/') || Boolean(frontmatter.value.category)
  return isPost && frontmatter.value.comment !== false
})

const isConfigured = computed(() => {
  const g = siteConfig.giscus
  return Boolean(g.enabled && g.repo && g.repoId && g.categoryId)
})

function loadGiscus() {
  if (!isConfigured.value || !container.value) return
  container.value.innerHTML = ''
  const g = siteConfig.giscus
  const script = document.createElement('script')
  script.src = 'https://giscus.app/client.js'
  script.async = true
  script.crossOrigin = 'anonymous'
  script.setAttribute('data-repo', g.repo)
  script.setAttribute('data-repo-id', g.repoId)
  script.setAttribute('data-category', g.category)
  script.setAttribute('data-category-id', g.categoryId)
  script.setAttribute('data-mapping', g.mapping)
  script.setAttribute('data-strict', '0')
  script.setAttribute('data-reactions-enabled', g.reactionsEnabled)
  script.setAttribute('data-emit-metadata', g.emitMetadata)
  script.setAttribute('data-input-position', g.inputPosition)
  script.setAttribute('data-theme', isDark.value ? 'transparent_dark' : 'light')
  script.setAttribute('data-lang', g.lang)
  container.value.appendChild(script)
}

function syncGiscusTheme() {
  const iframe = container.value?.querySelector<HTMLIFrameElement>('iframe.giscus-frame')
  if (!iframe || !iframe.contentWindow) return
  iframe.contentWindow.postMessage(
    { giscus: { setConfig: { theme: isDark.value ? 'transparent_dark' : 'light' } } },
    'https://giscus.app'
  )
}

onMounted(() => {
  if (shouldRender.value && isConfigured.value) {
    loadGiscus()
  }
})

watch(isDark, () => {
  syncGiscusTheme()
})

watch(() => route.path, async () => {
  await nextTick()
  if (shouldRender.value && isConfigured.value) {
    loadGiscus()
  }
})
</script>

<template>
  <section v-if="shouldRender" class="sq-comments">
    <h3 class="sq-comments-title">评论交流</h3>
    <div v-if="isConfigured" ref="container" class="sq-giscus-mount" />
    <div v-else class="sq-comments-placeholder">
      评论区（Giscus）已就绪：开启 GitHub Discussions 后，在
      <code>docs/.vitepress/data/site.ts</code>
      填入 <code>repoId</code> 与 <code>categoryId</code> 并将 <code>enabled</code> 设为 <code>true</code> 即可启用。
    </div>
  </section>
</template>

<style scoped>
.sq-comments {
  margin-top: 36px;
  padding-top: 24px;
  border-top: 1px solid var(--sq-border);
}

.sq-comments-title {
  margin: 0 0 16px;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--sq-text-1);
}

.sq-comments-placeholder {
  padding: 16px 20px;
  border-radius: 12px;
  background: var(--sq-surface);
  border: 1px dashed var(--sq-border);
  font-size: 0.88rem;
  line-height: 1.7;
  color: var(--sq-text-3);
}

.sq-comments-placeholder code {
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--sq-surface-muted);
  color: var(--vp-c-brand-1);
  font-size: 0.84em;
}
</style>
