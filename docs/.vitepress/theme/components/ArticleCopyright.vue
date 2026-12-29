<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useData, useRoute } from 'vitepress'
import { siteConfig } from '../../data/site'
import { data as posts } from '../posts.data'

const { frontmatter } = useData()
const route = useRoute()
const currentUrl = ref('')

const isPostPage = computed(() => route.path.includes('/posts/') || Boolean(frontmatter.value.category))

const currentPost = computed(() => {
  const cleanRoute = route.path.replace(/\.html$/, '').replace(/\/$/, '')
  return posts.find((p) => {
    const cleanUrl = p.url.replace(/\.html$/, '').replace(/\/$/, '')
    return cleanUrl === cleanRoute || route.path.endsWith(cleanUrl) || route.path.endsWith(`${cleanUrl}.html`)
  })
})

onMounted(() => {
  currentUrl.value = window.location.href
})
</script>

<template>
  <section v-if="isPostPage" class="sq-copyright">
    <div class="sq-copyright-row">
      <span class="sq-copyright-label">本文作者</span>
      <span>{{ siteConfig.author }}</span>
    </div>
    <div v-if="currentPost?.date" class="sq-copyright-row">
      <span class="sq-copyright-label">发布时间</span>
      <span>{{ currentPost.date }}</span>
    </div>
    <div v-if="currentUrl" class="sq-copyright-row">
      <span class="sq-copyright-label">本文链接</span>
      <a :href="currentUrl" class="sq-copyright-link">{{ currentUrl }}</a>
    </div>
    <div class="sq-copyright-row">
      <span class="sq-copyright-label">版权声明</span>
      <span>
        本博客所有原创文章除特别声明外，均采用
        <a
          href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans"
          target="_blank"
          rel="noopener noreferrer"
          class="sq-copyright-link"
        >CC BY-NC-SA 4.0</a>
        许可协议，转载请注明出处。
      </span>
    </div>
  </section>
</template>

<style scoped>
.sq-copyright {
  margin-top: 40px;
  padding: 18px 22px;
  background: var(--sq-surface);
  border: 1px solid var(--sq-border);
  border-left: 4px solid var(--vp-c-brand-1);
  border-radius: 12px;
  font-size: 0.88rem;
  color: var(--sq-text-2);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sq-copyright-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  line-height: 1.6;
}

.sq-copyright-label {
  font-weight: 600;
  color: var(--sq-text-1);
  min-width: 68px;
}

.sq-copyright-link {
  color: var(--vp-c-brand-1);
  word-break: break-all;
  text-decoration: none;
}

.sq-copyright-link:hover {
  text-decoration: underline;
}
</style>
