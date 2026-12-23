/**
 * frontmatter 里的 tags 归一化。
 * 支持的原始形态：数组、逗号 / 中文逗号 / 分号 / 换行分隔的字符串、单个字符串。
 * 结果去空白、去掉开头的 `#`，按原样保留大小写并去重。
 */
export function normalizeTags(value: unknown): string[] {
  const chunks: string[] = []

  const push = (input: unknown) => {
    if (input == null) return

    if (Array.isArray(input)) {
      for (const item of input) push(item)
      return
    }

    if (typeof input !== 'string' && typeof input !== 'number') return

    for (const part of String(input).split(/[,，;；\n\r]+/)) {
      const tag = part.trim().replace(/^#+/, '').trim()
      if (tag) chunks.push(tag)
    }
  }

  push(value)
  return [...new Set(chunks)]
}
