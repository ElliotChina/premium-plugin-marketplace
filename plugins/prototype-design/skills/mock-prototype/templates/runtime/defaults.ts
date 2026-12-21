/**
 * 未声明接口的默认响应。只按路径末段匹配，按数组顺序取第一条命中的规则。
 * 顺序有讲究：`page-count` 必须排在 `count` 前面，否则会被当成计数返回 0。
 * TODO(project)：按项目的分页与统计返回结构调整；规则顺序由单测锁定。
 */
export type DefaultRule = [pattern: RegExp, make: () => unknown]

export const DEFAULT_RULES: DefaultRule[] = [
  [/(^|\/)page-count$/, () => ({})],
  [/(^|\/)summary$/, () => ({})],
  [/(^|\/)page$/, () => ({ list: [], total: 0 })],
  [/(^|\/)(simple-)?list$/, () => []],
  [/(^|\/)(detail-)?count$/, () => 0],
]

/** 无匹配规则时返回 null */
export function defaultResponse(key: string): unknown {
  const path = key.slice(key.indexOf(' ') + 1)
  const hit = DEFAULT_RULES.find(([pattern]) => pattern.test(path))
  return hit ? hit[1]() : null
}
