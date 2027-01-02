export interface CategoryMeta {
  /** Gradient CSS value for auto-generated article covers */
  gradient: string
  /** Secondary glow color for subtle cover depth */
  glow: string
  /** Accent color for badges and highlights */
  accent: string
  /** Short english/symbol label displayed on auto-generated covers */
  badge: string
  /** Short Chinese subtitle for category header */
  tagline: string
}

export interface GiscusConfig {
  enabled: boolean
  repo: string
  repoId: string
  category: string
  categoryId: string
  mapping: 'pathname' | 'url' | 'title' | 'og:title'
  reactionsEnabled: '0' | '1'
  emitMetadata: '0' | '1'
  inputPosition: 'top' | 'bottom'
  lang: string
}

export interface SiteConfig {
  /** GitHub Pages base path. Use '/blog/' for <user>.github.io/blog, or '/' for <user>.github.io */
  base: string
  title: string
  subtitle: string
  description: string
  author: string
  email: string
  githubUsername: string
  repoName: string
  githubUrl: string
  avatar: string
  /** Blog start time for live footer uptime timer (local ISO-like string) */
  createTime: string
  /** Optional custom Hero background images. Leave empty to use animated CSS Aurora mesh. */
  heroBgLight: string
  heroBgDark: string
  /** Typewriter mottos cycled on the Hero section */
  mottos: string[]
  /** Default primary categories shown even before posts exist in them */
  defaultCategories: string[]
  /** Global master switch: open all navigation links (except in-page anchors & mailto) in a new tab */
  openLinksInNewTab: boolean
  /** Visual styling map for category auto-covers and badges */
  categoryMeta: Record<string, CategoryMeta>
  /** Default fallback style for any custom category added later */
  defaultCategoryMeta: CategoryMeta
  /** Giscus comment system powered by GitHub Discussions */
  giscus: GiscusConfig
}

export const siteConfig: SiteConfig = {
  base: '/blog/',
  title: "DoraAImon's Blog",
  subtitle: 'AI、数学与哲学花园',
  description: '哆啦AI梦（DoraAImon）的技术与思考博客，专注 AI Infra、计算机与工程、哲学与随想。',
  author: '哆啦AI梦',
  email: '1971801006@qq.com',
  githubUsername: 'DoraAImon',
  repoName: 'blog',
  githubUrl: 'https://github.com/DoraAImon',
  avatar: '/images/avatar.png',
  createTime: '2022-08-28 16:30:30',
  heroBgLight: '',
  heroBgDark: '',
  mottos: [
    '在显存与算力之间，寻找每一纳秒的优雅。',
    '一边流泪调 CUDA，一边快乐看 Loss 下降。',
    '慢一点没关系，把底层逻辑与世界看清就好。'
  ],
  defaultCategories: ['AI Infra', '计算机与工程', '哲学与随想'],
  openLinksInNewTab: true,
  categoryMeta: {
    'AI Infra': {
      gradient: 'linear-gradient(135deg, #0ea5e9 0%, #0d9488 52%, #10b981 100%)',
      glow: 'rgba(16, 185, 129, 0.45)',
      accent: '#0ea5e9',
      badge: 'AI INFRA',
      tagline: 'CUDA、算子优化、推理引擎与模型系统'
    },
    '计算机与工程': {
      gradient: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 55%, #06b6d4 100%)',
      glow: 'rgba(99, 102, 241, 0.45)',
      accent: '#6366f1',
      badge: 'SYSTEMS',
      tagline: '操作系统、体系结构、C++ / Python 与工程实践'
    },
    '哲学与随想': {
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 50%, #ec4899 100%)',
      glow: 'rgba(245, 158, 11, 0.4)',
      accent: '#f59e0b',
      badge: 'THOUGHTS',
      tagline: '第一性原理、读书笔记、认知方法与生活随笔'
    }
  },
  defaultCategoryMeta: {
    gradient: 'linear-gradient(135deg, #0284c7 0%, #6366f1 55%, #8b5cf6 100%)',
    glow: 'rgba(99, 102, 241, 0.4)',
    accent: '#0284c7',
    badge: 'NOTES',
    tagline: '持续沉淀的技术与思考记录'
  },
  giscus: {
    enabled: false,
    repo: 'DoraAImon/blog',
    repoId: '',
    category: 'Announcements',
    categoryId: '',
    mapping: 'pathname',
    reactionsEnabled: '1',
    emitMetadata: '0',
    inputPosition: 'top',
    lang: 'zh-CN'
  }
}
