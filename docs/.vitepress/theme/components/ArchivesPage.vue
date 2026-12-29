<script setup lang="ts">
import { computed } from 'vue'
import { data as posts, type PostItem } from '../posts.data'
import { resolveLink } from '../utils'

const totalWords = computed(() => posts.reduce((sum, p) => sum + p.wordCount, 0))
const totalCategories = computed(() => new Set(posts.map((p) => p.category)).size)

const groupedByYearMonth = computed(() => {
  const yearMap = new Map<number, Map<number, PostItem[]>>()
  for (const p of posts) {
    const monthNum = parseInt(p.date.slice(5, 7), 10) || 1
    let monthMap = yearMap.get(p.year)
    if (!monthMap) {
      monthMap = new Map<number, PostItem[]>()
      yearMap.set(p.year, monthMap)
    }
    const list = monthMap.get(monthNum) || []
    list.push(p)
    monthMap.set(monthNum, list)
  }

  return Array.from(yearMap.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, monthMap]) => {
      const months = Array.from(monthMap.entries())
        .sort((a, b) => b[0] - a[0])
        .map(([month, items]) => ({
          month,
          label: `${String(month).padStart(2, '0')} 月`,
          items
        }))
      const total = months.reduce((sum, m) => sum + m.items.length, 0)
      return { year, total, months }
    })
})

function formatShortDate(dateStr: string): string {
  return dateStr.slice(5)
}
</script>

<template>
  <div class="sq-subpage">
    <section class="sq-page-hero">
      <div class="sq-container sq-page-hero-inner">
        <h1 class="sq-page-title">文章归档</h1>
        <p class="sq-page-subtitle">
          共记录 <strong>{{ posts.length }}</strong> 篇文章 · <strong>{{ totalCategories }}</strong> 个分类 · 累计约 <strong>{{ totalWords.toLocaleString() }}</strong> 字
        </p>
      </div>
    </section>

    <div class="sq-container sq-archive-body">
      <div v-for="yearGroup in groupedByYearMonth" :key="yearGroup.year" class="sq-year-group">
        <div class="sq-year-header">
          <span class="sq-year-num">{{ yearGroup.year }}</span>
          <span class="sq-year-count">{{ yearGroup.total }} 篇</span>
        </div>

        <div v-for="monthGroup in yearGroup.months" :key="`${yearGroup.year}-${monthGroup.month}`" class="sq-month-group">
          <div class="sq-month-header">
            <span class="sq-month-label">{{ monthGroup.label }}</span>
            <span class="sq-month-count">{{ monthGroup.items.length }} 篇</span>
          </div>

          <ul class="sq-timeline">
            <li v-for="post in monthGroup.items" :key="post.url" class="sq-timeline-item">
              <span class="sq-timeline-dot" />
              <a :href="resolveLink(post.url)" class="sq-timeline-card">
                <span class="sq-timeline-date">{{ formatShortDate(post.date) }}</span>
                <span class="sq-timeline-title">{{ post.title }}</span>
                <span class="sq-timeline-right">
                  <span class="sq-cat-badge">{{ post.category }}</span>
                  <span class="sq-timeline-read">{{ post.readingTime }} 分钟</span>
                </span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sq-subpage {
  padding-bottom: 80px;
}

.sq-page-subtitle strong {
  color: var(--vp-c-brand-1);
}

.sq-archive-body {
  max-width: 820px;
  margin-top: 40px;
}

.sq-year-group + .sq-year-group {
  margin-top: 42px;
}

.sq-year-header {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 18px;
}

.sq-year-num {
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--sq-text-1);
  letter-spacing: -0.02em;
}

.sq-year-count {
  font-size: 0.86rem;
  color: var(--sq-text-3);
}

.sq-month-group + .sq-month-group {
  margin-top: 26px;
}

.sq-month-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  padding-left: 2px;
}

.sq-month-label {
  font-size: 1rem;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  padding: 2px 12px;
  border-radius: 999px;
  font-variant-numeric: tabular-nums;
}

.sq-month-count {
  font-size: 0.8rem;
  color: var(--sq-text-3);
}

.sq-timeline {
  list-style: none;
  margin: 0;
  padding: 0 0 0 24px;
  position: relative;
}

.sq-timeline::before {
  content: '';
  position: absolute;
  left: 7px;
  top: 10px;
  bottom: 10px;
  width: 2px;
  background: var(--sq-border);
}

.sq-timeline-item {
  position: relative;
  margin-bottom: 14px;
}

.sq-timeline-dot {
  position: absolute;
  left: -21px;
  top: 50%;
  transform: translateY(-50%);
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--sq-surface);
  border: 2px solid var(--vp-c-brand-1);
  z-index: 1;
}

.sq-timeline-card {
  display: grid;
  grid-template-columns: 62px 1fr auto;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  background: var(--sq-surface);
  border: 1px solid var(--sq-border);
  border-radius: 12px;
  text-decoration: none !important;
  color: inherit !important;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.sq-timeline-card:hover {
  transform: translateX(4px);
  border-color: var(--sq-border-hover);
  box-shadow: var(--sq-shadow-sm);
}

.sq-timeline-date {
  font-size: 0.86rem;
  color: var(--sq-text-3);
  font-variant-numeric: tabular-nums;
}

.sq-timeline-title {
  font-size: 0.98rem;
  font-weight: 600;
  color: var(--sq-text-1);
  line-height: 1.4;
}

.sq-timeline-card:hover .sq-timeline-title {
  color: var(--vp-c-brand-1);
}

.sq-timeline-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sq-timeline-read {
  font-size: 0.78rem;
  color: var(--sq-text-3);
  white-space: nowrap;
}

@media (max-width: 640px) {
  .sq-timeline-card {
    grid-template-columns: 1fr;
    gap: 8px;
  }
}
</style>
