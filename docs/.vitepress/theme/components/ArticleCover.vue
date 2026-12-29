<script setup lang="ts">
import { computed } from 'vue'
import { resolveAsset, getCategoryStyle } from '../utils'

const props = withDefaults(defineProps<{
  cover?: string
  category: string
  title?: string
  variant?: 'card' | 'featured' | 'banner'
}>(), {
  variant: 'card'
})

const imageUrl = computed(() => resolveAsset(props.cover))
const meta = computed(() => getCategoryStyle(props.category))
</script>

<template>
  <div class="sq-cover" :class="`sq-cover--${props.variant}`">
    <img
      v-if="imageUrl"
      :src="imageUrl"
      :alt="props.title || props.category"
      class="sq-cover-img no-zoom"
      loading="lazy"
    />
    <div
      v-else
      class="sq-cover-auto"
      :style="{ background: meta.gradient }"
    >
      <div class="sq-cover-grid" />
      <div class="sq-cover-glow" :style="{ background: meta.glow }" />
      <div class="sq-cover-content">
        <span class="sq-cover-badge">{{ meta.badge }}</span>
        <span v-if="props.variant === 'card' || props.variant === 'featured'" class="sq-cover-label">
          {{ props.category }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sq-cover {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--sq-surface-muted);
}

.sq-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.45s ease;
}

.sq-cover-auto {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.sq-cover-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.14) 1px, transparent 1px);
  background-size: 22px 22px;
  mask-image: radial-gradient(circle at 50% 50%, #000 35%, transparent 95%);
  -webkit-mask-image: radial-gradient(circle at 50% 50%, #000 35%, transparent 95%);
}

.sq-cover-glow {
  position: absolute;
  width: 140px;
  height: 140px;
  border-radius: 50%;
  filter: blur(36px);
  top: -25%;
  right: -15%;
  opacity: 0.7;
}

.sq-cover-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px;
  text-align: center;
  color: #ffffff;
}

.sq-cover-badge {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.32);
  backdrop-filter: blur(6px);
}

.sq-cover-label {
  font-size: 0.95rem;
  font-weight: 700;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.sq-cover--banner .sq-cover-content {
  display: none;
}
</style>
