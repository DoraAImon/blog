<script setup lang="ts">
import { ref, computed } from 'vue'
import { resourceList } from '../../data/resources'

const activeCategory = ref('全部')

const categories = computed(() => {
  const unique = Array.from(new Set(resourceList.map((r) => r.category)))
  return ['全部', ...unique]
})

const filteredResources = computed(() => {
  if (activeCategory.value === '全部') return resourceList
  return resourceList.filter((r) => r.category === activeCategory.value)
})
</script>

<template>
  <div class="sq-subpage">
    <section class="sq-page-hero">
      <div class="sq-container sq-page-hero-inner">
        <h1 class="sq-page-title">开源资源库</h1>
        <p class="sq-page-subtitle">
          精选 AI Infra、GPU 算子、模型框架与工程工具链接，仅收录优质源地址与简评，维护轻量。
        </p>
      </div>
    </section>

    <div class="sq-container sq-res-body">
      <div class="sq-res-tabs">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="sq-res-tab"
          :class="{ active: activeCategory === cat }"
          @click="activeCategory = cat"
        >
          {{ cat }}
        </button>
      </div>

      <div class="sq-res-grid">
        <a
          v-for="item in filteredResources"
          :key="item.url"
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
          class="sq-res-card"
        >
          <div class="sq-res-top">
            <span class="sq-cat-badge">{{ item.category }}</span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="sq-ext-icon" aria-hidden="true">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" x2="21" y1="14" y2="3" />
            </svg>
          </div>
          <h3 class="sq-res-name">{{ item.name }}</h3>
          <div v-if="item.repo" class="sq-res-repo">{{ item.repo }}</div>
          <p class="sq-res-desc">{{ item.description }}</p>
          <div class="sq-res-tags">
            <span v-for="tag in item.tags" :key="tag" class="sq-tag-pill">{{ tag }}</span>
          </div>
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sq-subpage {
  padding-bottom: 80px;
}

.sq-res-body {
  margin-top: 32px;
}

.sq-res-tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-bottom: 28px;
}

.sq-res-tab {
  padding: 7px 16px;
  border-radius: 999px;
  border: 1px solid var(--sq-border);
  background: var(--sq-surface);
  color: var(--sq-text-2);
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sq-res-tab:hover {
  border-color: var(--sq-border-hover);
  color: var(--vp-c-brand-1);
}

.sq-res-tab.active {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #ffffff;
}

.sq-res-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.sq-res-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  background: var(--sq-surface);
  border: 1px solid var(--sq-border);
  border-radius: var(--sq-radius);
  box-shadow: var(--sq-shadow-sm);
  text-decoration: none !important;
  color: inherit !important;
  transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
}

.sq-res-card:hover {
  transform: translateY(-3px);
  border-color: var(--sq-border-hover);
  box-shadow: var(--sq-shadow-md);
}

.sq-res-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sq-ext-icon {
  color: var(--sq-text-3);
  transition: color 0.2s ease, transform 0.2s ease;
}

.sq-res-card:hover .sq-ext-icon {
  color: var(--vp-c-brand-1);
  transform: translate(2px, -2px);
}

.sq-res-name {
  margin: 4px 0 0;
  font-size: 1.08rem;
  font-weight: 700;
  color: var(--sq-text-1);
}

.sq-res-card:hover .sq-res-name {
  color: var(--vp-c-brand-1);
}

.sq-res-repo {
  font-size: 0.78rem;
  color: var(--sq-text-3);
  font-family: var(--vp-font-family-mono);
}

.sq-res-desc {
  margin: 4px 0 6px;
  font-size: 0.88rem;
  line-height: 1.6;
  color: var(--sq-text-2);
  flex: 1;
}

.sq-res-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

@media (max-width: 960px) {
  .sq-res-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .sq-res-grid {
    grid-template-columns: 1fr;
  }
}
</style>
