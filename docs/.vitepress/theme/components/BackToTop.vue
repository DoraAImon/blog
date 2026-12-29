<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

const visible = ref(false)
const progress = ref(0)

const radius = 19
const circumference = 2 * Math.PI * radius
const dashOffset = computed(() => circumference * (1 - progress.value))

function onScroll() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  visible.value = scrollTop > 320
  progress.value = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})
</script>

<template>
  <Transition name="sq-btt-fade">
    <button
      v-if="visible"
      type="button"
      class="sq-back-to-top"
      aria-label="回到顶部"
      title="回到顶部"
      @click="scrollToTop"
    >
      <svg class="sq-btt-ring" viewBox="0 0 44 44" aria-hidden="true">
        <circle class="sq-btt-track" cx="22" cy="22" :r="radius" />
        <circle
          class="sq-btt-progress"
          cx="22"
          cy="22"
          :r="radius"
          :stroke-dasharray="circumference"
          :stroke-dashoffset="dashOffset"
        />
      </svg>
      <svg class="sq-btt-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m18 15-6-6-6 6" />
      </svg>
    </button>
  </Transition>
</template>

<style scoped>
.sq-back-to-top {
  position: fixed;
  right: 24px;
  bottom: 28px;
  z-index: 40;
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid var(--sq-glass-border);
  background: var(--sq-glass-bg-strong);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: var(--sq-shadow-md);
  color: var(--vp-c-brand-1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, color 0.2s ease;
}

.sq-back-to-top:hover {
  transform: translateY(-3px);
  box-shadow: var(--sq-shadow-lg);
}

.sq-btt-ring {
  position: absolute;
  inset: 0;
  width: 44px;
  height: 44px;
  transform: rotate(-90deg);
}

.sq-btt-track {
  fill: none;
  stroke: var(--sq-border);
  stroke-width: 2.5;
}

.sq-btt-progress {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 2.5;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.1s linear;
}

.sq-btt-icon {
  position: relative;
  z-index: 1;
}

.sq-btt-fade-enter-active,
.sq-btt-fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.sq-btt-fade-enter-from,
.sq-btt-fade-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.92);
}

@media (max-width: 640px) {
  .sq-back-to-top {
    right: 16px;
    bottom: 20px;
    width: 40px;
    height: 40px;
  }

  .sq-btt-ring {
    width: 40px;
    height: 40px;
  }
}
</style>
