import { defineConfig } from 'vitepress'
import { katex } from '@mdit/plugin-katex'
import { siteConfig } from './data/site'

export default defineConfig({
  base: siteConfig.base,
  lang: 'zh-CN',
  title: siteConfig.title,
  description: siteConfig.description,
  cleanUrls: false,
  lastUpdated: true,
  appearance: true,

  head: [
    ['link', { rel: 'icon', type: 'image/png', href: `${siteConfig.base}favicon.png` }],
    ['link', { rel: 'icon', href: `${siteConfig.base}favicon.ico` }],
    ['link', { rel: 'apple-touch-icon', href: `${siteConfig.base}favicon.png` }],
    ['meta', { name: 'author', content: siteConfig.author }],
    ['meta', { name: 'theme-color', content: '#0ea5e9' }]
  ],

  markdown: {
    lineNumbers: true,
    languageAlias: {
      cuda: 'cpp',
      cu: 'cpp',
      cuh: 'cpp'
    },
    theme: {
      light: 'github-light',
      dark: 'one-dark-pro'
    },
    config: (md) => {
      // Enable KaTeX math rendering at build time (zero client JS overhead)
      md.use(katex, {
        delimiters: 'all',
        mathFence: true,
        throwOnError: false
      })

      // Transform ```mermaid code fences into SSR-safe client MermaidBlock component
      const defaultFence = md.renderer.rules.fence
      md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        const info = token.info.trim().split(/\s+/)[0]
        if (info === 'mermaid') {
          const encoded = encodeURIComponent(token.content)
          return `<ClientOnly><MermaidBlock code="${encoded}" /></ClientOnly>\n`
        }
        if (defaultFence) {
          return defaultFence(tokens, idx, options, env, self)
        }
        return self.renderToken(tokens, idx, options)
      }
    }
  },

  themeConfig: {
    logo: siteConfig.avatar,
    siteTitle: siteConfig.title,
    nav: [
      { text: '首页', link: '/' },
      { text: '分类', link: '/categories' },
      { text: '归档', link: '/archives' },
      { text: '资源库', link: '/resources' },
      { text: '关于我', link: '/about' }
    ],
    socialLinks: [
      { icon: 'github', link: siteConfig.githubUrl }
    ],
    outline: {
      level: [2, 3],
      label: '文章目录'
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索',
            buttonAriaLabel: '搜索文章'
          },
          modal: {
            displayDetails: '显示详情列表',
            resetButtonTitle: '清除查询条件',
            backButtonTitle: '关闭搜索',
            noResultsText: '没有找到相关文章',
            footer: {
              selectText: '选择',
              selectKeyAriaLabel: '回车',
              navigateText: '切换',
              navigateUpKeyAriaLabel: '上方向键',
              navigateDownKeyAriaLabel: '下方向键',
              closeText: '关闭',
              closeKeyAriaLabel: 'ESC'
            }
          }
        }
      }
    },
    docFooter: {
      prev: false,
      next: false
    },
    lastUpdated: {
      text: '最后更新于'
    },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题切换',
    lightModeSwitchTitle: '切换到亮色模式',
    darkModeSwitchTitle: '切换到暗黑模式'
  }
})
