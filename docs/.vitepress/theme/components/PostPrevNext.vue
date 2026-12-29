<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vitepress'
import { data as posts } from '../posts.data'
import { resolveLink } from '../utils'

const route = useRoute()

const currentIndex = computed(() => {
  const cleanRoute = route.path.replace(/\.html$/, '').replace(/\/$/, '')
  return posts.findIndex((p) => {
    const cleanUrl = p.url.replace(/\.html$/, '').replace(/\/$/, '')
    return cleanUrl === cleanRoute || route.path.endsWith(cleanUrl) || route.path.endsWith(`${cleanUrl}.html`)
  })
})

const isPostPage = computed(() => currentIndex.value !== -1)

// Posts are sorted newest-first, so prev (older) is index + 1 and next (newer) is index - 1
const olderPost = computed(() => {
  if (currentIndex.value === -1 || currentIndex.value >= posts.length - 1) return null
  return posts[currentIndex.value + 1]
})

const newerPost = computed(() => {
  if (currentIndex.value <= 0) return null
  return posts[currentIndex.value - 1]
})
</script>

<template>
  <nav v-if="isPostPage && (olderPost || newerPost)" class="sq-prev-next" aria-label="文章导航">
    <a v-if="olderPost" :href="resolveLink(olderPost.url)" class="sq-pn-card sq-pn-prev">
      <span class="sq-pn-label">← 上一篇</span>
      <span class="sq-pn-title">{{ olderPost.title }}</span>
    </a>
    <div v-else class="sq-pn-spacer" />

    <a v-if="newerPost" :href="resolveLink(newerPost.url)" class="sq-pn-card sq-pn-next">
      <span class="sq-pn-label">下一篇 →</span>
      <span class="sq-pn-title">{{ newerPost.title }}</span>
    </a>
    <div v-else class="sq-pn-spacer" />
  </nav>
</template>

<style scoped>
.sq-prev-next {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 24px;
}

.sq-pn-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 20px;
  background: var(--sq-surface);
  border: 1px solid var(--sq-border);
  border-radius: 12px;
  text-decoration: none !important;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.sq-pn-card:hover {
  transform: translateY(-2px);
  border-color: var(--sq-border-hover);
  box-shadow: var(--sq-shadow-sm);
}

.sq-pn-next {
  text-align: right;
  align-items: flex-end;
}

.sq-pn-label {
  font-size: 0.78rem;
  color: var(--sq-text-3);
}

.sq-pn-title {
  font-size: 0.96rem;
  font-weight: 600;
  color: var(--sq-text-1);
  line-height: 1.4;
}

.sq-pn-card:hover .sq-pn-title {
  color: var(--vp-c-brand-1);
}

@media (max-width: 640px) {
  .sq-prev-next {
    grid-template-columns: 1fr;
  }

  .sq-pn-spacer {
    display: none;
  }
}
</style>
