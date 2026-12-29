<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { siteConfig } from '../../data/site'
import { data as posts } from '../posts.data'
import { resolveLink } from '../utils'
import ArticleCover from './ArticleCover.vue'

const selectedCategory = ref('全部')
const selectedTag = ref('')

// Merge configured default categories with any dynamically discovered ones
const categoryStats = computed(() => {
  const counts = new Map<string, number>()
  for (const cat of siteConfig.defaultCategories) {
    counts.set(cat, 0)
  }
  for (const p of posts) {
    counts.set(p.category, (counts.get(p.category) || 0) + 1)
  }
  return Array.from(counts.entries()).map(([name, count]) => ({ name, count }))
})

const tagStats = computed(() => {
  const counts = new Map<string, number>()
  for (const p of posts) {
    for (const tag of p.tags) {
      counts.set(tag, (counts.get(tag) || 0) + 1)
    }
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
})

const filteredPosts = computed(() => {
  return posts.filter((p) => {
    const matchCat = selectedCategory.value === '全部' || p.category === selectedCategory.value
    const matchTag = !selectedTag.value || p.tags.includes(selectedTag.value)
    return matchCat && matchTag
  })
})

function pickCategory(cat: string) {
  selectedCategory.value = cat
  selectedTag.value = ''
}

function pickTag(tag: string) {
  if (selectedTag.value === tag) {
    selectedTag.value = ''
  } else {
    selectedTag.value = tag
    selectedCategory.value = '全部'
  }
}

onMounted(() => {
  const params = new URLSearchParams(window.location.search)
  const cat = params.get('category')
  const tag = params.get('tag')
  if (cat) selectedCategory.value = cat
  if (tag) selectedTag.value = tag
})
</script>

<template>
  <div class="sq-subpage">
    <section class="sq-page-hero">
      <div class="sq-container sq-page-hero-inner">
        <h1 class="sq-page-title">分类与标签</h1>
        <p class="sq-page-subtitle">
          从文章 Frontmatter 自动聚合，涵盖 {{ categoryStats.length }} 个分类与 {{ tagStats.length }} 个标签。
        </p>
      </div>
    </section>

    <div class="sq-container sq-filter-section">
      <!-- Categories -->
      <div class="sq-filter-card">
        <div class="sq-filter-group">
          <div class="sq-filter-label">分类筛选</div>
          <div class="sq-chip-list">
            <button
              type="button"
              class="sq-chip"
              :class="{ active: selectedCategory === '全部' && !selectedTag }"
              @click="pickCategory('全部')"
            >
              <span>全部</span>
              <span class="sq-chip-count">{{ posts.length }}</span>
            </button>
            <button
              v-for="cat in categoryStats"
              :key="cat.name"
              type="button"
              class="sq-chip"
              :class="{ active: selectedCategory === cat.name }"
              @click="pickCategory(cat.name)"
            >
              <span>{{ cat.name }}</span>
              <span class="sq-chip-count">{{ cat.count }}</span>
            </button>
          </div>
        </div>

        <div v-if="tagStats.length" class="sq-filter-group">
          <div class="sq-filter-label">热门标签</div>
          <div class="sq-chip-list">
            <button
              v-for="tag in tagStats"
              :key="tag.name"
              type="button"
              class="sq-tag-chip"
              :class="{ active: selectedTag === tag.name }"
              @click="pickTag(tag.name)"
            >
              # {{ tag.name }}
              <span class="sq-chip-count">{{ tag.count }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Filtered Post List -->
      <div class="sq-result-meta">
        <span>
          当前展示
          <strong v-if="selectedTag">标签「# {{ selectedTag }}」</strong>
          <strong v-else>{{ selectedCategory }}</strong>
          下的 <strong>{{ filteredPosts.length }}</strong> 篇文章
        </span>
        <button
          v-if="selectedCategory !== '全部' || selectedTag"
          type="button"
          class="sq-reset-btn"
          @click="pickCategory('全部')"
        >
          重置筛选
        </button>
      </div>

      <div v-if="filteredPosts.length" class="sq-post-list">
        <a
          v-for="post in filteredPosts"
          :key="post.url"
          :href="resolveLink(post.url)"
          class="sq-article-card"
        >
          <div class="sq-article-card-body">
            <div class="sq-article-card-top">
              <span class="sq-cat-badge">{{ post.category }}</span>
              <span>{{ post.date }}</span>
              <span>·</span>
              <span>约 {{ post.readingTime }} 分钟</span>
            </div>
            <h3 class="sq-article-card-title">{{ post.title }}</h3>
            <p class="sq-article-card-desc">{{ post.description }}</p>
            <div v-if="post.tags.length" class="sq-article-card-tags">
              <span v-for="tag in post.tags.slice(0, 4)" :key="tag" class="sq-tag-pill">
                # {{ tag }}
              </span>
            </div>
          </div>

          <div class="sq-article-card-cover">
            <ArticleCover
              :cover="post.cover"
              :category="post.category"
              :title="post.title"
              variant="card"
            />
          </div>
        </a>
      </div>

      <div v-else class="sq-empty">
        该分类暂时还没有发布文章，写好 Markdown 放入 <code>docs/posts/</code> 即可自动出现在这里。
      </div>
    </div>
  </div>
</template>

<style scoped>
.sq-subpage {
  padding-bottom: 80px;
}

.sq-filter-section {
  margin-top: 32px;
}

.sq-filter-card {
  background: var(--sq-surface);
  border: 1px solid var(--sq-border);
  border-radius: var(--sq-radius);
  padding: 22px 24px;
  box-shadow: var(--sq-shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.sq-filter-label {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--sq-text-3);
  margin-bottom: 10px;
  letter-spacing: 0.04em;
}

.sq-chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.sq-chip,
.sq-tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid var(--sq-border);
  background: var(--sq-bg);
  color: var(--sq-text-2);
  font-size: 0.86rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sq-tag-chip {
  border-radius: 8px;
  font-size: 0.82rem;
  padding: 4px 11px;
}

.sq-chip:hover,
.sq-tag-chip:hover {
  border-color: var(--sq-border-hover);
  color: var(--vp-c-brand-1);
}

.sq-chip.active,
.sq-tag-chip.active {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #ffffff;
}

.sq-chip-count {
  font-size: 0.75rem;
  opacity: 0.78;
}

.sq-result-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 26px 0 18px;
  font-size: 0.9rem;
  color: var(--sq-text-2);
}

.sq-result-meta strong {
  color: var(--sq-text-1);
}

.sq-reset-btn {
  background: none;
  border: none;
  color: var(--vp-c-brand-1);
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
}

.sq-post-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.sq-empty {
  padding: 44px 24px;
  text-align: center;
  background: var(--sq-surface);
  border: 1px dashed var(--sq-border);
  border-radius: var(--sq-radius);
  color: var(--sq-text-3);
  font-size: 0.92rem;
}

.sq-empty code {
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--sq-surface-muted);
  color: var(--vp-c-brand-1);
}
</style>
