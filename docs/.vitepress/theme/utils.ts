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

/**
 * Apply the global `siteConfig.openLinksInNewTab` switch to an anchor element.
 * Skips in-page hash anchors, mailto/tel/javascript links, and downloads.
 */
export function applyLinkTarget(anchor: HTMLAnchorElement): void {
  const rawHref = (anchor.getAttribute('href') || '').trim()
  if (
    !rawHref ||
    rawHref.startsWith('#') ||
    /^(mailto:|tel:|javascript:)/i.test(rawHref) ||
    anchor.hasAttribute('download')
  ) {
    return
  }

  // Skip same-page hash jumps (e.g. VitePress TOC outline links)
  if (typeof window !== 'undefined') {
    try {
      const targetUrl = new URL(anchor.href, window.location.href)
      if (
        targetUrl.origin === window.location.origin &&
        targetUrl.pathname === window.location.pathname &&
        targetUrl.search === window.location.search &&
        Boolean(targetUrl.hash)
      ) {
        return
      }
    } catch {
      // Ignore malformed URLs
    }
  }

  if (siteConfig.openLinksInNewTab) {
    anchor.setAttribute('target', '_blank')
    const relSet = new Set(
      (anchor.getAttribute('rel') || '')
        .split(/\s+/)
        .filter(Boolean)
    )
    relSet.add('noopener')
    relSet.add('noreferrer')
    anchor.setAttribute('rel', Array.from(relSet).join(' '))
  } else if (anchor.getAttribute('target') === '_blank') {
    anchor.removeAttribute('target')
  }
}
