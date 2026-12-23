import { queryCollection } from '@nuxt/content/server'
import { normalizeTags } from '../../../app/utils/tags'

interface ListRow {
  path: string
  title?: string
  description?: string
  meta?: Record<string, unknown>
}

/**
 * 静态博客文章列表元数据接口。
 * - 开发环境走服务端原生 better-sqlite3（无客户端 WASM 阻塞）；
 * - 静态构建（nuxt generate）时预渲染为 dist/api/content/list.json；
 * - frontmatter 的 tags 在这里统一归一化成字符串数组，避免把原始写法带到客户端。
 */
export default defineEventHandler(async (event) => {
  const rows = (await queryCollection(event, 'content')
    .select('path', 'title', 'description', 'meta')
    .order('path', 'ASC')
    .all()) as ListRow[]

  return rows.map((row) => ({
    ...row,
    meta: {
      ...(row.meta ?? {}),
      tags: normalizeTags(row.meta?.tags)
    }
  }))
})
