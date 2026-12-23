import { defineStore } from 'pinia'

/** `page.body.toc` 里的一条 —— nuxt/content 把 ## 解析成这个结构 */
interface TocLink {
  id?: string
  text?: string
  depth?: number
  children?: TocLink[]
}

/** `page.body.toc` 本身 */
export interface TocTree {
  title?: string
  depth?: number
  searchDepth?: number
  links?: TocLink[]
}

/** 摊平后的一条锚点：层级只用来控制目录缩进 */
export interface TocItem {
  id: string
  text: string
  depth: number
}

/**
 * 把 toc 摊平成一维。
 * 默认深度是 2（只有 ##），所以通常就是顶层平铺；
 * 但一旦以后把 toc.depth 调大（比如 3），嵌套层级也不会丢。
 */
export function flattenToc(toc?: TocTree | null): TocItem[] {
  const out: TocItem[] = []
  const walk = (links?: TocLink[]) => {
    for (const link of links ?? []) {
      if (!link?.id) continue
      out.push({ id: link.id, text: link.text || link.id, depth: link.depth ?? 2 })
      if (link.children?.length) walk(link.children)
    }
  }
  walk(toc?.links)
  return out
}

/**
 * 文档阅读状态。
 *
 * 为什么用 store 而不是 props：layout 与 page 是**兄弟关系**，
 * `[...slug].vue` 拿到文档信息后要交给 `slug-layout.vue` 里的分享按钮用，
 * 中间没有父子链路可以传值，store 就是那条链路。
 *
 * 目前记录：当前文档(path/title/description) + 锚点列表(toc)。
 */
export const useReaderStore = defineStore('reader', () => {
  /** 当前文档路径 */
  const path = ref('')
  const title = ref('')
  /** 当前文档描述（分享 / 兜底 meta 用） */
  const description = ref('')
  /** 当前文档的全部锚点 */
  const toc = ref<TocItem[]>([])

  /** 装载一篇文章。直接吃 `page.body.toc`（也接受已摊平的数组）。 */
  function setArticle(payload: {
    path: string
    title?: string | null
    description?: string | null
    toc?: TocTree | TocItem[] | null
  }) {
    path.value = payload.path
    title.value = payload.title ?? ''
    description.value = payload.description ?? ''
    toc.value = Array.isArray(payload.toc) ? payload.toc : flattenToc(payload.toc)
  }

  function clear() {
    path.value = ''
    title.value = ''
    description.value = ''
    toc.value = []
  }

  return {
    path,
    title,
    description,
    toc,
    setArticle,
    clear
  }
})
