import { withBase } from 'vitepress'
import { siteConfig, type CategoryMeta } from '../data/site'

/**
 * Resolve an asset path safely for VitePress `base`.
 * External URLs (http/https/data) are returned unchanged.
 */
export function resolveAsset(path?: string): string {
  if (!path) return ''
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:')) {
    return path
  }
  const normalized = path.startsWith('/') ? path : `/${path}`
  return withBase(normalized)
}

/**
 * Resolve an internal route link safely for VitePress `base`.
 */
export function resolveLink(path: string): string {
  if (!path) return withBase('/')
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('#') || path.startsWith('mailto:')) {
    return path
  }
  const normalized = path.startsWith('/') ? path : `/${path}`
  return withBase(normalized)
}

/**
 * Retrieve visual theme metadata for a category, falling back cleanly for custom categories.
 */
export function getCategoryStyle(category: string): CategoryMeta {
  return siteConfig.categoryMeta[category] || siteConfig.defaultCategoryMeta
}
