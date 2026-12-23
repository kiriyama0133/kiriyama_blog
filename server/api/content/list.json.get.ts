import { queryCollection } from '@nuxt/content/server'

/**
 * 静态博客文章列表元数据接口。
 * - 开发环境走服务端原生 better-sqlite3（无客户端 WASM 阻塞）；
 * - 静态构建（nuxt generate）时预渲染为 dist/api/content/list.json。
 */
export default defineEventHandler(async (event) => {
  return await queryCollection(event, 'content')
    .select('path', 'title', 'description', 'meta')
    .order('path', 'ASC')
    .all()
})
