<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useData } from 'vitepress'
import { siteConfig } from '../../data/site'
import { data as posts } from '../posts.data'
import { resolveAsset, resolveLink } from '../utils'
import ArticleCover from './ArticleCover.vue'

const { isDark } = useData()

// Optional custom Hero background image from siteConfig
const heroBgImage = computed(() => {
  const path = isDark.value ? siteConfig.heroBgDark : siteConfig.heroBgLight
  return resolveAsset(path)
})

// Typewriter motto animation
const displayMotto = ref(siteConfig.mottos[0] || '')
let mottoIndex = 0
let charIndex = 0
let deleting = false
let typeTimer: ReturnType<typeof setTimeout> | null = null

function tickTypewriter() {
  const mottos = siteConfig.mottos
  if (!mottos.length) return
  const current = mottos[mottoIndex % mottos.length]

  if (!deleting) {
    charIndex += 1
    displayMotto.value = current.slice(0, charIndex)
    if (charIndex >= current.length) {
      deleting = true
      typeTimer = setTimeout(tickTypewriter, 2500)
      return
    }
    typeTimer = setTimeout(tickTypewriter, 76)
  } else {
    charIndex -= 1
    displayMotto.value = current.slice(0, charIndex)
    if (charIndex <= 0) {
      deleting = false
      mottoIndex = (mottoIndex + 1) % mottos.length
      typeTimer = setTimeout(tickTypewriter, 360)
      return
    }
    typeTimer = setTimeout(tickTypewriter, 34)
  }
}

// Email copy toast feedback
const emailCopied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null
async function copyEmail() {
  try {
    await navigator.clipboard.writeText(siteConfig.email)
    emailCopied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      emailCopied.value = false
    }, 2000)
  } catch {
    window.location.href = `mailto:${siteConfig.email}`
  }
}

// Scroll-linked transparent navbar using IntersectionObserver (no layout thrashing)
const heroRef = ref<HTMLElement | null>(null)
const featuredRef = ref<HTMLElement | null>(null)
const latestRef = ref<HTMLElement | null>(null)
const featuredVisible = ref(true)
const latestVisible = ref(true)

let heroObserver: IntersectionObserver | null = null
let revealObserver: IntersectionObserver | null = null

function fallbackScrollTopCheck() {
  const heroHeight = heroRef.value ? heroRef.value.offsetHeight : 560
  if (window.scrollY < Math.max(80, heroHeight - 120)) {
    document.documentElement.classList.add('is-home-top')
  } else {
    document.documentElement.classList.remove('is-home-top')
  }
}

function scrollToContent() {
  const el = document.getElementById('content-start')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function syncWallpaperClass() {
  if (heroBgImage.value) {
    document.documentElement.classList.add('is-home-wallpaper')
  } else {
    document.documentElement.classList.remove('is-home-wallpaper')
  }
}

watch(heroBgImage, () => {
  if (typeof document !== 'undefined') syncWallpaperClass()
})

onMounted(() => {
  // Set initial navbar transparent state & wallpaper contrast class immediately
  syncWallpaperClass()
  fallbackScrollTopCheck()

  if ('IntersectionObserver' in window && heroRef.value) {
    heroObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry && entry.isIntersecting) {
          document.documentElement.classList.add('is-home-top')
        } else {
          document.documentElement.classList.remove('is-home-top')
        }
      },
      { threshold: 0.08, rootMargin: '-72px 0px 0px 0px' }
    )
    heroObserver.observe(heroRef.value)
  } else {
    window.addEventListener('scroll', fallbackScrollTopCheck, { passive: true })
  }

  // Subtle scroll-reveal for lower content sections (safe fallback stays visible)
  if ('IntersectionObserver' in window) {
    featuredVisible.value = false
    latestVisible.value = false
    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (entry.target === featuredRef.value) featuredVisible.value = true
            if (entry.target === latestRef.value) latestVisible.value = true
            revealObserver?.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -30px 0px' }
    )
    if (featuredRef.value) revealObserver.observe(featuredRef.value)
    if (latestRef.value) revealObserver.observe(latestRef.value)
    // Guarantee visibility even on very tall screens or automated snapshots
    setTimeout(() => {
      featuredVisible.value = true
      latestVisible.value = true
    }, 800)
  }

  // Start typewriter after SSR hydration
  charIndex = displayMotto.value.length
  deleting = true
  typeTimer = setTimeout(tickTypewriter, 2600)
})

onUnmounted(() => {
  document.documentElement.classList.remove('is-home-top')
  document.documentElement.classList.remove('is-home-wallpaper')
  heroObserver?.disconnect()
  heroObserver = null
  revealObserver?.disconnect()
  revealObserver = null
  window.removeEventListener('scroll', fallbackScrollTopCheck)
  if (typeTimer) {
    clearTimeout(typeTimer)
    typeTimer = null
  }
  if (copyTimer) {
    clearTimeout(copyTimer)
    copyTimer = null
  }
})

// Featured posts (up to 3)
const featuredPosts = computed(() => {
  const picked = posts.filter((p) => p.featured)
  return (picked.length ? picked : posts).slice(0, 3)
})

// Paginated latest posts
const pageSize = 6
const currentPage = ref(1)
const totalPages = computed(() => Math.max(1, Math.ceil(posts.length / pageSize)))
const pagedPosts = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return posts.slice(start, start + pageSize)
})

function goPage(page: number) {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  const el = document.getElementById('latest-posts')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// Dynamic quick category pills (default 3 + any extras in posts)
const quickCategories = computed(() => {
  const set = new Set<string>(siteConfig.defaultCategories)
  for (const p of posts) {
    if (p.category) set.add(p.category)
  }
  return Array.from(set)
})
</script>

<template>
  <div class="sq-home">
    <!-- Calm Fixed Atmospheric Backdrop for Content Region -->
    <div class="sq-home-backdrop" aria-hidden="true">
      <div class="sq-content-tint" />
      <div class="sq-content-dots" />
      <svg class="sq-horizon-waves" viewBox="0 0 1440 240" preserveAspectRatio="none">
        <path class="sq-wave-back" d="M0,150 C260,92 480,192 760,140 C1040,88 1240,164 1440,118 L1440,240 L0,240 Z" />
        <path class="sq-wave-front" d="M0,192 C320,154 620,220 960,178 C1190,150 1330,196 1440,176 L1440,240 L0,240 Z" />
      </svg>
    </div>

    <!-- Full-Screen CSS Animated Aurora Fluid Mesh + Dot-Grid Hero -->
    <section ref="heroRef" class="sq-hero" :class="{ 'has-wallpaper': Boolean(heroBgImage) }">
      <!-- Optional user wallpaper background with dark scrim -->
      <div
        v-if="heroBgImage"
        class="sq-hero-wallpaper"
        :style="{ backgroundImage: `url(${heroBgImage})` }"
      />
      <!-- Default theme-adaptive CSS Aurora fluid mesh + fine dot-grid -->
      <div v-else class="sq-hero-canvas" aria-hidden="true">
        <div class="sq-hero-blob sq-hero-blob-1" />
        <div class="sq-hero-blob sq-hero-blob-2" />
        <div class="sq-hero-blob sq-hero-blob-3" />
        <div class="sq-hero-grid" />
      </div>
      <div v-if="heroBgImage" class="sq-hero-scrim" aria-hidden="true" />

      <div class="sq-hero-inner">
        <!-- Circular glowing avatar -->
        <div class="sq-avatar-ring">
          <img
            :src="resolveAsset(siteConfig.avatar)"
            :alt="siteConfig.author"
            class="sq-avatar no-zoom"
          />
        </div>

        <h1 class="sq-hero-title">{{ siteConfig.title }}</h1>
        <p class="sq-hero-subtitle">{{ siteConfig.author }} · {{ siteConfig.subtitle }}</p>

        <!-- Circular translucent social & quick-action icon row (echoing Welcome.vue) -->
        <div class="sq-icon-row">
          <a
            :href="siteConfig.githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="sq-circle-btn"
            aria-label="GitHub"
            title="GitHub"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.11.79-.25.79-.55v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a10.97 10.97 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12v3.14c0 .3.21.66.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
          </a>

          <button
            type="button"
            class="sq-circle-btn"
            :aria-label="emailCopied ? '已复制邮箱' : '复制邮箱'"
            :title="emailCopied ? '已复制邮箱' : siteConfig.email"
            @click="copyEmail"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </button>

          <a
            :href="resolveLink('/archives')"
            class="sq-circle-btn"
            aria-label="文章归档"
            title="文章归档"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect width="20" height="5" x="2" y="3" rx="1" />
              <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
              <path d="M10 12h4" />
            </svg>
          </a>

          <a
            :href="resolveLink('/resources')"
            class="sq-circle-btn"
            aria-label="开源资源库"
            title="开源资源库"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m12 3-9 5 9 5 9-5-9-5Z" />
              <path d="M3 13l9 5 9-5" />
              <path d="M3 18l9 5 9-5" />
            </svg>
          </a>
        </div>

        <Transition name="sq-toast-fade">
          <div v-if="emailCopied" class="sq-copy-toast">
            已复制邮箱：{{ siteConfig.email }}
          </div>
        </Transition>

        <!-- Minimalist hairline divider (echoing Welcome.vue hr) -->
        <div class="sq-hero-divider" aria-hidden="true" />

        <!-- Typewriter motto -->
        <p class="sq-hero-motto" aria-live="polite">
          <span>{{ displayMotto }}</span>
          <span class="sq-cursor" aria-hidden="true">|</span>
        </p>

        <!-- Quick navigation pill strip (echoing Welcome.vue #waypoint buttons) -->
        <nav class="sq-hero-nav" aria-label="首页快捷导航">
          <a
            v-for="cat in quickCategories"
            :key="cat"
            :href="resolveLink(`/categories?category=${encodeURIComponent(cat)}`)"
            class="sq-hero-pill"
          >
            {{ cat }}
          </a>
          <a :href="resolveLink('/resources')" class="sq-hero-pill sq-hero-pill-accent">
            开源资源库 →
          </a>
        </nav>

        <div class="sq-hero-stats">
          <span>共 <strong>{{ posts.length }}</strong> 篇文章</span>
          <span class="sq-stat-sep">·</span>
          <span><strong>{{ quickCategories.length }}</strong> 个专栏</span>
        </div>
      </div>

      <!-- Smooth bottom gradient bridge to content -->
      <div class="sq-hero-fade" aria-hidden="true" />

      <button type="button" class="sq-scroll-down" aria-label="向下浏览文章" @click="scrollToContent">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
    </section>

    <!-- Main Content Region -->
    <main id="content-start" class="sq-main">
      <div class="sq-container">
        <!-- Featured Posts (Overlay gallery style inspired by Recommend.vue) -->
        <section
          v-if="featuredPosts.length"
          ref="featuredRef"
          class="sq-section sq-reveal"
          :class="{ 'is-visible': featuredVisible }"
        >
          <div class="sq-section-banner">
            <div class="sq-section-heading">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="sq-heading-icon" aria-hidden="true">
                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
              </svg>
              <h2>精选推荐</h2>
            </div>
            <a :href="resolveLink('/archives')" class="sq-section-more">全部归档 →</a>
          </div>

          <div class="sq-featured-grid">
            <a
              v-for="post in featuredPosts"
              :key="post.url"
              :href="resolveLink(post.url)"
              class="sq-featured-card"
            >
              <div class="sq-featured-media">
                <ArticleCover
                  :cover="post.cover"
                  :category="post.category"
                  :title="post.title"
                  variant="banner"
                />
                <div class="sq-featured-overlay">
                  <div class="sq-featured-meta">
                    <span class="sq-featured-cat">{{ post.category }}</span>
                    <span class="sq-featured-date">{{ post.date }}</span>
                  </div>
                  <h3 class="sq-featured-title">{{ post.title }}</h3>
                </div>
              </div>
            </a>
          </div>
        </section>

        <!-- Latest Articles (Left-Text / Right-Cover style inspired by ArticleList.vue) -->
        <section
          id="latest-posts"
          ref="latestRef"
          class="sq-section sq-reveal"
          :class="{ 'is-visible': latestVisible }"
        >
          <div class="sq-section-banner">
            <div class="sq-section-heading">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="sq-heading-icon" aria-hidden="true">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
              </svg>
              <h2>最新文章</h2>
            </div>
            <span class="sq-section-count">共 {{ posts.length }} 篇</span>
          </div>

          <div class="sq-post-list">
            <a
              v-for="post in pagedPosts"
              :key="post.url"
              :href="resolveLink(post.url)"
              class="sq-article-card"
            >
              <div class="sq-article-card-body">
                <div class="sq-article-card-main">
                  <h3 class="sq-article-card-title">{{ post.title }}</h3>
                  <p class="sq-article-card-desc">{{ post.description }}</p>
                  <div v-if="post.tags.length" class="sq-article-card-tags">
                    <span v-for="tag in post.tags.slice(0, 4)" :key="tag" class="sq-tag-pill">
                      # {{ tag }}
                    </span>
                  </div>
                </div>

                <div class="sq-article-card-footer">
                  <div class="sq-article-meta-left">
                    <span class="sq-mini-author">
                      <img
                        :src="resolveAsset(siteConfig.avatar)"
                        :alt="siteConfig.author"
                        class="sq-mini-avatar no-zoom"
                      />
                      <span>{{ siteConfig.author }}</span>
                    </span>
                    <span class="sq-meta-item">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <rect width="18" height="18" x="3" y="4" rx="2" />
                        <line x1="16" x2="16" y1="2" y2="6" />
                        <line x1="8" x2="8" y1="2" y2="6" />
                        <line x1="3" x2="21" y1="10" y2="10" />
                      </svg>
                      <span>{{ post.date }}</span>
                    </span>
                    <span class="sq-meta-item">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>{{ post.readingTime }} 分钟</span>
                    </span>
                  </div>
                  <span class="sq-cat-outline">{{ post.category }}</span>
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

          <!-- Glassmorphic Pagination -->
          <div v-if="totalPages > 1" class="sq-pagination">
            <button
              type="button"
              class="sq-page-btn"
              :disabled="currentPage === 1"
              @click="goPage(currentPage - 1)"
            >
              上一页
            </button>
            <div class="sq-page-numbers">
              <button
                v-for="p in totalPages"
                :key="p"
                type="button"
                class="sq-page-num"
                :class="{ active: p === currentPage }"
                @click="goPage(p)"
              >
                {{ p }}
              </button>
            </div>
            <button
              type="button"
              class="sq-page-btn"
              :disabled="currentPage === totalPages"
              @click="goPage(currentPage + 1)"
            >
              下一页
            </button>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
.sq-home {
  position: relative;
  min-height: 100vh;
  overflow-x: clip;
}

/* Calm unified backdrop behind the article content area */
.sq-home-backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  background: var(--sq-bg);
}

.sq-content-tint {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(640px 420px at 12% 28%, rgba(14, 165, 233, 0.06), transparent 72%),
    radial-gradient(580px 420px at 88% 66%, rgba(20, 184, 166, 0.05), transparent 72%);
}

:global(.dark) .sq-content-tint {
  background:
    radial-gradient(640px 420px at 14% 30%, rgba(14, 165, 233, 0.1), transparent 72%),
    radial-gradient(560px 420px at 86% 66%, rgba(45, 212, 191, 0.07), transparent 72%);
}

.sq-content-dots {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(var(--sq-dot-color) 1.05px, transparent 1.05px);
  background-size: 28px 28px;
  opacity: 0.42;
}

.sq-horizon-waves {
  display: none;
}

/* =========================================================
   Full-Screen CSS Animated Aurora Fluid Mesh + Dot-Grid Hero
   ========================================================= */
.sq-hero {
  position: relative;
  z-index: 1;
  min-height: clamp(600px, 92vh, 880px);
  margin-top: calc(var(--vp-nav-height) * -1);
  padding: calc(var(--vp-nav-height) + 42px) 24px 92px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  overflow: hidden;
  background: var(--sq-hero-bg);
}

.sq-hero-wallpaper {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  transform: scale(1.02);
}

.sq-hero-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    rgba(6, 16, 32, 0.46) 0%,
    rgba(8, 22, 42, 0.56) 65%,
    rgba(8, 22, 42, 0.72) 100%
  );
}

.sq-hero-canvas {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.sq-hero-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(88px);
  opacity: 0.55;
  will-change: transform;
}

.sq-hero-blob-1 {
  width: 560px;
  height: 560px;
  top: -150px;
  left: -100px;
  background: radial-gradient(circle, #38bdf8 0%, #0ea5e9 48%, transparent 75%);
  animation: auroraFloat1 16s ease-in-out infinite;
}

.sq-hero-blob-2 {
  width: 520px;
  height: 520px;
  bottom: -140px;
  right: -80px;
  background: radial-gradient(circle, #2dd4bf 0%, #0d9488 48%, transparent 75%);
  animation: auroraFloat2 20s ease-in-out infinite;
}

.sq-hero-blob-3 {
  width: 460px;
  height: 460px;
  top: 24%;
  left: 46%;
  background: radial-gradient(circle, #818cf8 0%, #6366f1 46%, transparent 74%);
  opacity: 0.34;
  animation: auroraFloat3 18s ease-in-out infinite;
}

:global(.dark) .sq-hero-blob {
  opacity: 0.35;
}

:global(.dark) .sq-hero-blob-3 {
  opacity: 0.28;
}

.sq-hero-grid {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(var(--sq-dot-color) 1.25px, transparent 1.25px);
  background-size: 26px 26px;
  mask-image: radial-gradient(ellipse 78% 72% at 50% 48%, #000 28%, transparent 95%);
  -webkit-mask-image: radial-gradient(ellipse 78% 72% at 50% 48%, #000 28%, transparent 95%);
}

/* Seamless feathered transition from Hero into unified content background */
.sq-hero-fade {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 112px;
  background: linear-gradient(
    to bottom,
    transparent 0%,
    var(--sq-bg) 100%
  );
  pointer-events: none;
}

.sq-hero-inner {
  position: relative;
  z-index: 2;
  max-width: min(760px, 100%);
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.sq-avatar-ring {
  padding: 4px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.8), rgba(45, 212, 191, 0.72), rgba(129, 140, 248, 0.72));
  box-shadow: 0 12px 36px rgba(14, 165, 233, 0.28);
  margin-bottom: 20px;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
}

.sq-avatar-ring:hover {
  transform: scale(1.05);
  box-shadow: 0 16px 46px rgba(14, 165, 233, 0.42);
}

.sq-avatar {
  width: 118px;
  height: 118px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  border: 3px solid var(--sq-surface);
}

.sq-hero-title {
  margin: 0;
  font-size: clamp(1.85rem, 5vw, 3.4rem);
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.18;
  background: linear-gradient(135deg, var(--sq-text-1) 30%, var(--vp-c-brand-1) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  max-width: 100%;
  overflow-wrap: break-word;
}

.sq-hero-subtitle {
  margin: 10px 0 0;
  font-size: clamp(0.98rem, 1.9vw, 1.14rem);
  font-weight: 500;
  letter-spacing: 0.05em;
  color: var(--sq-text-2);
}

/* Circular icon row (echoing Welcome.vue) */
.sq-icon-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 22px;
}

.sq-circle-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--sq-text-1) !important;
  background: var(--sq-glass-bg);
  border: 1px solid var(--sq-border);
  box-shadow: var(--sq-shadow-sm);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  cursor: pointer;
  text-decoration: none !important;
  transition: transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}

.sq-circle-btn:hover {
  transform: translateY(-2px);
  background: var(--sq-surface);
  border-color: var(--sq-border-hover);
  color: var(--vp-c-brand-1) !important;
  box-shadow: var(--sq-shadow-md);
}

.sq-copy-toast {
  margin-top: 10px;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.78rem;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border: 1px solid var(--sq-border-hover);
  backdrop-filter: blur(8px);
}

.sq-toast-fade-enter-active,
.sq-toast-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.sq-toast-fade-enter-from,
.sq-toast-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* Hairline divider (echoing Welcome.vue hr) */
.sq-hero-divider {
  width: min(320px, 60%);
  height: 1px;
  margin: 22px 0 18px;
  background: linear-gradient(90deg, transparent 0%, rgba(14, 165, 233, 0.45) 50%, transparent 100%);
}

.sq-hero-motto {
  margin: 0;
  min-height: 1.7em;
  font-size: clamp(0.95rem, 1.7vw, 1.06rem);
  font-weight: 400;
  letter-spacing: 0.03em;
  color: var(--sq-text-2);
  padding: 6px 18px;
  border-radius: 999px;
  background: var(--sq-glass-bg);
  border: 1px solid var(--sq-glass-border);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.sq-cursor {
  display: inline-block;
  margin-left: 2px;
  color: var(--vp-c-brand-1);
  animation: sqBlink 1s steps(1) infinite;
}

/* Lower Hero quick nav strip (echoing Welcome.vue #waypoint) */
.sq-hero-nav {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 22px;
}

.sq-hero-pill {
  padding: 7px 16px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--sq-text-2) !important;
  background: var(--sq-glass-bg);
  border: 1px solid var(--sq-glass-border);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: var(--sq-shadow-sm);
  text-decoration: none !important;
  transition: transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.sq-hero-pill:hover {
  transform: translateY(-2px);
  color: var(--vp-c-brand-1) !important;
  border-color: var(--sq-border-hover);
  background: var(--sq-glass-bg-strong);
}

.sq-hero-pill-accent {
  color: var(--vp-c-brand-1) !important;
  background: var(--vp-c-brand-soft);
  border-color: rgba(14, 165, 233, 0.28);
}

.sq-hero-pill-accent:hover {
  border-color: var(--vp-c-brand-1);
}

.sq-hero-stats {
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  color: var(--sq-text-3);
}

.sq-hero-stats strong {
  color: var(--vp-c-brand-1);
  font-weight: 700;
}

.sq-stat-sep {
  opacity: 0.55;
}

.sq-scroll-down {
  position: absolute;
  bottom: 22px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 3;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid var(--sq-border);
  background: var(--sq-glass-bg);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: var(--sq-text-2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  animation: sqBounce 2.2s ease-in-out infinite;
  transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
}

.sq-scroll-down:hover {
  color: var(--vp-c-brand-1);
  border-color: var(--sq-border-hover);
}

/* White-over-scrim overrides ONLY when custom wallpaper image is enabled in site.ts */
.sq-hero.has-wallpaper .sq-avatar {
  border-color: rgba(255, 255, 255, 0.92);
}

.sq-hero.has-wallpaper .sq-hero-title {
  background: none;
  color: #ffffff;
  text-shadow: 0 4px 24px rgba(2, 12, 27, 0.4);
}

.sq-hero.has-wallpaper .sq-hero-subtitle,
.sq-hero.has-wallpaper .sq-hero-stats {
  color: rgba(226, 232, 240, 0.92);
}

.sq-hero.has-wallpaper .sq-hero-stats strong,
.sq-hero.has-wallpaper .sq-cursor {
  color: #7dd3fc;
}

.sq-hero.has-wallpaper .sq-hero-divider {
  background: linear-gradient(90deg, transparent 0%, rgba(186, 230, 253, 0.7) 50%, transparent 100%);
}

.sq-hero.has-wallpaper .sq-hero-motto,
.sq-hero.has-wallpaper .sq-circle-btn,
.sq-hero.has-wallpaper .sq-hero-pill,
.sq-hero.has-wallpaper .sq-scroll-down {
  color: rgba(255, 255, 255, 0.92) !important;
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.28);
}

.sq-hero.has-wallpaper .sq-circle-btn:hover,
.sq-hero.has-wallpaper .sq-hero-pill:hover,
.sq-hero.has-wallpaper .sq-scroll-down:hover {
  background: rgba(56, 189, 248, 0.3);
  border-color: rgba(125, 211, 252, 0.65);
  color: #ffffff !important;
}

.sq-hero.has-wallpaper .sq-hero-pill-accent {
  background: rgba(14, 165, 233, 0.32);
  border-color: rgba(125, 211, 252, 0.55);
}

/* =========================================================
   Main Content Sections
   ========================================================= */
.sq-main {
  position: relative;
  z-index: 1;
  padding: 28px 0 84px;
}

.sq-section + .sq-section {
  margin-top: 52px;
}

/* Glassmorphic section title bar (echoing Recommend.vue / ArticleList.vue) */
.sq-section-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 20px;
  margin-bottom: 22px;
  border-radius: 14px;
  background: var(--sq-glass-bg);
  backdrop-filter: blur(14px) saturate(145%);
  -webkit-backdrop-filter: blur(14px) saturate(145%);
  border: 1px solid var(--sq-glass-border);
  box-shadow: var(--sq-glass-shadow);
}

.sq-section-heading {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.sq-heading-icon {
  color: var(--vp-c-brand-1);
  flex-shrink: 0;
}

.sq-section-heading h2 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--sq-text-1);
  letter-spacing: 0.01em;
}

.sq-section-more {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  white-space: nowrap;
}

.sq-section-more:hover {
  text-decoration: underline;
}

.sq-section-count {
  font-size: 0.82rem;
  color: var(--sq-text-3);
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--sq-surface-muted);
}

/* Featured Posts — Overlay Gallery Cards (Inspired by Recommend.vue) */
.sq-featured-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.sq-featured-card {
  display: block;
  border-radius: var(--sq-radius);
  overflow: hidden;
  border: 1px solid var(--sq-glass-border);
  box-shadow: var(--sq-glass-shadow);
  text-decoration: none !important;
  background: var(--sq-surface);
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, border-color 0.28s ease;
}

.sq-featured-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--sq-shadow-lg);
  border-color: var(--sq-border-hover);
}

.sq-featured-card:hover :deep(.sq-cover-img),
.sq-featured-card:hover :deep(.sq-cover-auto) {
  transform: scale(1.06);
}

.sq-featured-media {
  position: relative;
  height: 196px;
  overflow: hidden;
}

.sq-featured-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 8px;
  padding: 18px;
  background: linear-gradient(
    to top,
    rgba(6, 16, 32, 0.86) 0%,
    rgba(6, 16, 32, 0.44) 54%,
    rgba(6, 16, 32, 0.08) 100%
  );
}

.sq-featured-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.78rem;
}

.sq-featured-cat {
  padding: 2px 9px;
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.72rem;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(6px);
}

.sq-featured-date {
  color: rgba(226, 232, 240, 0.9);
  font-variant-numeric: tabular-nums;
}

.sq-featured-title {
  margin: 0;
  font-size: 1.04rem;
  font-weight: 700;
  line-height: 1.42;
  color: #ffffff;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.32);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@media (max-width: 980px) {
  .sq-featured-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .sq-hero {
    min-height: 540px;
    padding: calc(var(--vp-nav-height) + 26px) 16px 84px;
  }

  .sq-avatar {
    width: 96px;
    height: 96px;
  }

  .sq-hero-title {
    font-size: 1.85rem;
  }

  .sq-hero-subtitle {
    font-size: 0.92rem;
  }

  .sq-hero-motto {
    font-size: 0.9rem;
    padding: 0 8px;
  }

  .sq-hero-pill {
    padding: 6px 12px;
    font-size: 0.8rem;
  }

  .sq-featured-grid {
    grid-template-columns: 1fr;
  }

  .sq-featured-media {
    height: 180px;
  }

  .sq-section-banner {
    padding: 11px 15px;
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
}

/* Latest Posts List */
.sq-post-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* Glassmorphic Pagination */
.sq-pagination {
  margin-top: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}

.sq-page-btn,
.sq-page-num {
  padding: 8px 16px;
  border-radius: 999px;
  background: var(--sq-glass-bg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--sq-glass-border);
  box-shadow: var(--sq-shadow-sm);
  color: var(--sq-text-1);
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sq-page-num {
  min-width: 38px;
  padding: 8px 12px;
  font-variant-numeric: tabular-nums;
}

.sq-page-btn:hover:not(:disabled),
.sq-page-num:hover {
  border-color: var(--sq-border-hover);
  color: var(--vp-c-brand-1);
  transform: translateY(-1px);
}

.sq-page-num.active {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #ffffff;
}

.sq-page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.sq-page-numbers {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
</style>
