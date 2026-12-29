<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useData } from 'vitepress'

const { frontmatter } = useData()
const progress = ref(0)

const isDocPage = computed(() => frontmatter.value.layout !== 'page' && frontmatter.value.layout !== 'home')

function updateProgress() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  if (docHeight <= 0) {
    progress.value = 0
    return
  }
  progress.value = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))
}

onMounted(() => {
  updateProgress()
  window.addEventListener('scroll', updateProgress, { passive: true })
  window.addEventListener('resize', updateProgress, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateProgress)
  window.removeEventListener('resize', updateProgress)
})
</script>

<template>
  <div v-if="isDocPage" class="sq-progress-track" aria-hidden="true">
    <div class="sq-progress-bar" :style="{ width: `${progress}%` }" />
  </div>
</template>

<style scoped>
.sq-progress-track {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 3px;
  z-index: 100;
  background: transparent;
  pointer-events: none;
}

.sq-progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #0ea5e9 0%, #14b8a6 55%, #6366f1 100%);
  transition: width 0.08s linear;
  box-shadow: 0 0 8px rgba(14, 165, 233, 0.45);
}
</style>
