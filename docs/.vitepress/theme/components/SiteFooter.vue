<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { siteConfig } from '../../data/site'
import { data as posts } from '../posts.data'
import { resolveLink } from '../utils'

const uptimeText = ref('')
let timer: ReturnType<typeof setInterval> | null = null

function updateUptime() {
  const start = new Date(siteConfig.createTime.replace(' ', 'T')).getTime()
  const now = Date.now()
  let diff = Math.max(0, Math.floor((now - start) / 1000))

  const yearSec = 365 * 24 * 3600
  const daySec = 24 * 3600

  const years = Math.floor(diff / yearSec)
  diff %= yearSec
  const days = Math.floor(diff / daySec)
  diff %= daySec
  const hours = Math.floor(diff / 3600)
  diff %= 3600
  const minutes = Math.floor(diff / 60)
  const seconds = diff % 60

  uptimeText.value = `${years} 年 ${days} 天 ${hours} 时 ${minutes} 分 ${seconds} 秒`
}

onMounted(() => {
  updateUptime()
  timer = setInterval(updateUptime, 1000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
})
</script>

<template>
  <footer class="sq-footer">
    <div class="sq-container sq-footer-inner">
      <div class="sq-footer-brand">
        <div class="sq-footer-title">{{ siteConfig.title }} · {{ siteConfig.author }}</div>
        <div class="sq-footer-sub">{{ siteConfig.subtitle }} · 已发布 <strong>{{ posts.length }}</strong> 篇文章</div>
      </div>

      <div class="sq-footer-links">
        <a :href="siteConfig.githubUrl" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a :href="`mailto:${siteConfig.email}`">Email</a>
        <a :href="resolveLink('/archives')">归档</a>
        <a :href="resolveLink('/resources')">资源库</a>
      </div>

      <div class="sq-footer-uptime">
        我的博客已营业：
        <span class="sq-uptime-value">{{ uptimeText || '计算中…' }}</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.sq-footer {
  position: relative;
  z-index: 1;
  background: var(--sq-glass-bg);
  backdrop-filter: blur(16px) saturate(150%);
  -webkit-backdrop-filter: blur(16px) saturate(150%);
  border-top: 1px solid var(--sq-glass-border);
  padding: 32px 0;
  color: var(--sq-text-2);
  font-size: 0.88rem;
}

.sq-footer-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
}

.sq-footer-title {
  font-size: 0.98rem;
  font-weight: 700;
  color: var(--sq-text-1);
}

.sq-footer-sub {
  color: var(--sq-text-3);
  margin-top: 4px;
}

.sq-footer-sub strong {
  color: var(--vp-c-brand-1);
}

.sq-footer-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 18px;
}

.sq-footer-links a {
  color: var(--sq-text-2);
  text-decoration: none;
  transition: color 0.2s ease;
}

.sq-footer-links a:hover {
  color: var(--vp-c-brand-1);
}

.sq-footer-uptime {
  font-size: 0.84rem;
  color: var(--sq-text-3);
}

.sq-uptime-value {
  color: var(--vp-c-brand-1);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}
</style>
