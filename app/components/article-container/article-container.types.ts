/** 文章容器（列表中的单篇卡片）消费的数据形状；与 store 的 SummaryItem 结构兼容 */
export interface ArticleContainerItem {
  path: string
  title: string
  description: string
  date?: string
  tags?: string[]
  /** 可选：列表接口若提供了预计阅读时长（分钟）就显示在日期后面 */
  readingTime?: number
  type?: string
}
