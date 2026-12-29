import { createContentLoader } from 'vitepress'

export interface PostItem {
  title: string
  url: string
  date: string
  timestamp: number
  year: number
  category: string
  tags: string[]
  description: string
  cover?: string
  featured: boolean
  wordCount: number
  readingTime: number
}

declare const data: PostItem[]
export { data }

function stripFrontmatterAndMarkdown(raw: string): string {
  // Remove YAML frontmatter
  let text = raw.replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n?/, '')
  // Remove code blocks (keep inner text out of prose summary)
  text = text.replace(/```[\s\S]*?```/g, ' ')
  // Remove inline code
  text = text.replace(/`[^`]*`/g, ' ')
  // Remove images & links (keep link text)
  text = text.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
  text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  // Remove display & inline math
  text = text.replace(/\$\$[\s\S]*?\$\$/g, ' ')
  text = text.replace(/\$[^$\n]+\$/g, ' ')
  // Remove HTML tags and markdown symbols
  text = text.replace(/<[^>]+>/g, ' ')
  text = text.replace(/[#>*_~|`\-+=]+/g, ' ')
  return text.replace(/\s+/g, ' ').trim()
}

function countWords(raw: string): number {
  const cleaned = stripFrontmatterAndMarkdown(raw)
  const cjk = (cleaned.match(/[\u4e00-\u9fa5]/g) || []).length
  const latin = (cleaned.replace(/[\u4e00-\u9fa5]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length
  return cjk + latin
}

function normalizeDate(raw: unknown): { date: string; timestamp: number; year: number } {
  let d: Date
  if (raw instanceof Date) {
    d = raw
  } else if (typeof raw === 'string' && raw.trim()) {
    d = new Date(raw)
  } else {
    d = new Date('2026-01-01')
  }
  if (Number.isNaN(d.getTime())) {
    d = new Date('2026-01-01')
  }
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return {
    date: `${year}-${month}-${day}`,
    timestamp: d.getTime(),
    year
  }
}

export default createContentLoader('posts/**/*.md', {
  includeSrc: true,
  transform(rawData): PostItem[] {
    return rawData
      .filter(({ frontmatter }) => frontmatter.draft !== true)
      .map(({ url, frontmatter, src }) => {
        const { date, timestamp, year } = normalizeDate(frontmatter.date)
        const rawSrc = src || ''
        const wordCount = countWords(rawSrc)
        const readingTime = Math.max(1, Math.ceil(wordCount / 350))

        let description = ''
        if (typeof frontmatter.description === 'string' && frontmatter.description.trim()) {
          description = frontmatter.description.trim()
        } else {
          const plain = stripFrontmatterAndMarkdown(rawSrc)
          description = plain.length > 140 ? `${plain.slice(0, 140)}…` : plain
        }

        const tags = Array.isArray(frontmatter.tags)
          ? frontmatter.tags.map((t) => String(t).trim()).filter(Boolean)
          : []

        return {
          title: typeof frontmatter.title === 'string' ? frontmatter.title.trim() : '未命名文章',
          url,
          date,
          timestamp,
          year,
          category: typeof frontmatter.category === 'string' && frontmatter.category.trim()
            ? frontmatter.category.trim()
            : '计算机与工程',
          tags,
          description,
          cover: typeof frontmatter.cover === 'string' && frontmatter.cover.trim()
            ? frontmatter.cover.trim()
            : undefined,
          featured: frontmatter.featured === true,
          wordCount,
          readingTime
        }
      })
      .sort((a, b) => b.timestamp - a.timestamp)
  }
})
