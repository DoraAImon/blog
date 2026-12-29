<script setup lang="ts">
import { computed } from 'vue'
import { useData, useRoute } from 'vitepress'
import { data as posts } from '../posts.data'
import { resolveLink } from '../utils'
import ArticleCover from './ArticleCover.vue'

const { frontmatter } = useData()
const route = useRoute()

const isPostPage = computed(() => route.path.includes('/posts/') || Boolean(frontmatter.value.category))

const currentPost = computed(() => {
  const cleanRoute = route.path.replace(/\.html$/, '').replace(/\/$/, '')
  return posts.find((p) => {
    const cleanUrl = p.url.replace(/\.html$/, '').replace(/\/$/, '')
    return cleanUrl === cleanRoute || route.path.endsWith(cleanUrl) || route.path.endsWith(`${cleanUrl}.html`)
  })
})

const title = computed(() => frontmatter.value.title || currentPost.value?.title || '')
const category = computed(() => frontmatter.value.category || currentPost.value?.category || '')
const tags = computed<string[]>(() => {
  if (Array.isArray(frontmatter.value.tags)) return frontmatter.value.tags
  return currentPost.value?.tags || []
})
const date = computed(() => {
  if (currentPost.value?.date) return currentPost.value.date
  const raw = frontmatter.value.date
  if (!raw) return ''
  const d = raw instanceof Date ? raw : new Date(raw)
  if (Number.isNaN(d.getTime())) return String(raw)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})
const cover = computed(() => frontmatter.value.cover || currentPost.value?.cover || '')
const wordCount = computed(() => currentPost.value?.wordCount || 0)
const readingTime = computed(() => currentPost.value?.readingTime || 1)
</script>

<template>
  <header v-if="isPostPage" class="sq-banner">
    <div class="sq-banner-bg">
      <ArticleCover :cover="cover" :category="category || 'AI Infra'" :title="title" variant="banner" />
      <div class="sq-banner-scrim" />
    </div>
    <div class="sq-banner-inner">
      <a
        v-if="category"
        class="sq-banner-category"
        :href="resolveLink(`/categories?category=${encodeURIComponent(category)}`)"
      >
        {{ category }}
      </a>
      <h1 class="sq-banner-title">{{ title }}</h1>
      <div class="sq-banner-meta">
        <span v-if="date">发布于 {{ date }}</span>
        <span v-if="wordCount > 0">约 {{ wordCount }} 字</span>
        <span v-if="readingTime > 0">阅读约 {{ readingTime }} 分钟</span>
      </div>
      <div v-if="tags.length" class="sq-banner-tags">
        <a
          v-for="tag in tags"
          :key="tag"
          class="sq-banner-tag"
          :href="resolveLink(`/categories?tag=${encodeURIComponent(tag)}`)"
        >
          # {{ tag }}
        </a>
      </div>
    </div>
  </header>
</template>

<style scoped>
.sq-banner {
  position: relative;
  border-radius: 18px;
  overflow: hidden;
  margin-bottom: 32px;
  min-height: 220px;
  display: flex;
  align-items: flex-end;
  box-shadow: var(--sq-shadow-md);
}

.sq-banner-bg {
  position: absolute;
  inset: 0;
}

.sq-banner-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(15, 23, 42, 0.82) 0%,
    rgba(15, 23, 42, 0.42) 55%,
    rgba(15, 23, 42, 0.18) 100%
  );
}

.sq-banner-inner {
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 28px 30px;
  color: #ffffff;
}

.sq-banner-category {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  color: #ffffff !important;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.32);
  backdrop-filter: blur(8px);
  text-decoration: none !important;
  margin-bottom: 12px;
  transition: background 0.2s ease;
}

.sq-banner-category:hover {
  background: rgba(255, 255, 255, 0.32);
}

.sq-banner-title {
  margin: 0 0 12px !important;
  padding: 0 !important;
  border: none !important;
  font-size: clamp(1.5rem, 2.8vw, 2.1rem) !important;
  font-weight: 800 !important;
  line-height: 1.3 !important;
  color: #ffffff !important;
  text-shadow: 0 2px 14px rgba(0, 0, 0, 0.28);
}

.sq-banner-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 0.86rem;
  color: rgba(241, 245, 249, 0.92);
}

.sq-banner-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.sq-banner-tag {
  font-size: 0.76rem;
  padding: 2px 10px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.36);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: rgba(241, 245, 249, 0.95) !important;
  text-decoration: none !important;
  transition: background 0.2s ease;
}

.sq-banner-tag:hover {
  background: rgba(14, 165, 233, 0.55);
}

@media (max-width: 640px) {
  .sq-banner {
    min-height: 185px;
  }

  .sq-banner-inner {
    padding: 20px;
  }
}
</style>
