import { queryCollection } from '@nuxt/content/server'

function canonicalPath(path: string): string {
  let decoded: string
  try {
    decoded = decodeURIComponent(path)
  } catch {
    decoded = path
  }
  return decoded.length > 1 ? decoded.replace(/\/+$/, '') : decoded
}

/**
 * 单篇文章内容静态 JSON 接口。
 * 请求路径形如 `/api/content/pages/<encoded-path>.json`，
 * 开发时由服务端原生 better-sqlite3 响应，静态生成时预渲染为独立 .json 文件，
 * 彻底消除浏览器端加载 @sqlite.org/sqlite-wasm 与回放 2.25MB sql_dump.txt 的主线程阻塞。
 */
export default defineEventHandler(async (event) => {
  const rawSlug = getRouterParam(event, 'slug') ?? ''
  const withoutExt = rawSlug.replace(/\.json$/i, '')
  const contentPath = canonicalPath(`/${withoutExt}`)

  const page = await queryCollection(event, 'content').path(contentPath).first()
  if (!page) {
    throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  }

  return page
})
