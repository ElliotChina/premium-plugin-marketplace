import type { MockHandlers } from './router'

/**
 * 合并多份处理器映射。同一接口键重复声明时直接报错，而不是让后者静默覆盖前者：
 * 否则两个页面对同一接口的假数据会互相顶替，问题很难发现。
 */
export function mergeHandlers(...maps: MockHandlers[]): MockHandlers {
  const merged: MockHandlers = {}
  for (const map of maps) {
    for (const key of Object.keys(map)) {
      if (key in merged) throw new Error(`[mock] 重复声明：${key}`)
      merged[key] = map[key]
    }
  }
  return merged
}
