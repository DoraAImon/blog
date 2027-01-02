<script setup lang="ts">
import { onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoute } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import ReadingProgress from './components/ReadingProgress.vue'
import ArticleBanner from './components/ArticleBanner.vue'
import ArticleCopyright from './components/ArticleCopyright.vue'
import PostPrevNext from './components/PostPrevNext.vue'
import GiscusComment from './components/GiscusComment.vue'
import SiteFooter from './components/SiteFooter.vue'
import BackToTop from './components/BackToTop.vue'
import { applyLinkTarget } from './utils'

const { Layout } = DefaultTheme
const route = useRoute()

let zoomInstance: { detach: () => void } | null = null

function syncAllLinks() {
  if (typeof document === 'undefined') return
  document.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(applyLinkTarget)
}

function handleLinkClick(event: MouseEvent) {
  const target = event.target as HTMLElement | null
  const anchor = target?.closest('a[href]') as HTMLAnchorElement | null
  if (anchor) {
    applyLinkTarget(anchor)
  }
}

async function initZoom() {
  if (zoomInstance) {
    zoomInstance.detach()
    zoomInstance = null
  }
  await nextTick()
  const images = document.querySelectorAll('.vp-doc img:not(.no-zoom)')
  if (!images.length) return
  const { default: mediumZoom } = await import('medium-zoom')
  zoomInstance = mediumZoom('.vp-doc img:not(.no-zoom)', {
    background: 'rgba(15, 23, 42, 0.82)',
    margin: 24
  })
}

onMounted(() => {
  initZoom()
  syncAllLinks()
  document.addEventListener('click', handleLinkClick, true)
})

watch(() => route.path, () => {
  initZoom()
  nextTick(syncAllLinks)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleLinkClick, true)
  if (zoomInstance) {
    zoomInstance.detach()
    zoomInstance = null
  }
})
</script>

<template>
  <Layout>
    <template #layout-top>
      <ReadingProgress />
    </template>
    <template #doc-before>
      <ArticleBanner />
    </template>
    <template #doc-after>
      <ArticleCopyright />
      <PostPrevNext />
      <GiscusComment />
    </template>
    <template #layout-bottom>
      <SiteFooter />
      <BackToTop />
    </template>
  </Layout>
</template>
