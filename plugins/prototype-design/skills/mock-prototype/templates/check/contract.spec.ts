import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { collectHandlers } from '../../src/mock/collect'
import { toMockKey } from '../../src/mock/router'

// TODO(project)：真实接口的源码目录，以及调用写法。
// 这里识别 get/post/put/patch/delete 的字符串地址（含相对路径）；封装方法（如 download）或其它写法需要改下面的正则。
const API_DIR = fileURLToPath(new URL('../../src/api', import.meta.url))
const CALL = /\.(get|post|put|patch|delete)\(\s*(?:\{\s*url:\s*)?[`'"]([^`'"]+)[`'"]/g

interface Scan {
  /** 真实接口键 */
  keys: Set<string>
  /** 含变量的动态路径数量，无法静态比对 */
  dynamic: number
}

/** 从一段源码中提取接口键 */
function scanSource(source: string): Scan {
  const scan: Scan = { keys: new Set(), dynamic: 0 }
  for (const [, method, path] of source.matchAll(CALL)) {
    if (path.includes('${')) scan.dynamic++
    else scan.keys.add(toMockKey(method, path))
  }
  return scan
}

/** 声明的接口键中，真实接口清单里找不到的 */
function missingKeys(declared: string[], endpoints: Set<string>): string[] {
  return declared.filter((key) => !endpoints.has(key))
}

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? listFiles(full) : [full]
  })
}

function scanDir(dir: string): Scan {
  const total: Scan = { keys: new Set(), dynamic: 0 }
  for (const file of listFiles(dir).filter((f) => /\.(ts|js|vue)$/.test(f))) {
    const scan = scanSource(readFileSync(file, 'utf8'))
    for (const key of scan.keys) total.keys.add(key)
    total.dynamic += scan.dynamic
  }
  return total
}

describe('契约扫描', () => {
  it('相对路径与绝对路径都规范化为接口键', () => {
    const { keys } = scanSource("request.get({ url: 'product/page' })\nrequest.post('/product/save')")
    expect([...keys].sort()).toEqual(['GET /product/page', 'POST /product/save'])
  })

  it('含变量的地址计入动态路径，不进入接口键', () => {
    const { keys, dynamic } = scanSource('request.get({ url: `/product/${id}` })')
    expect(keys.size).toBe(0)
    expect(dynamic).toBe(1)
  })
})

describe('契约判定', () => {
  it('声明的键不在真实接口清单中时报出该键', () => {
    expect(missingKeys(['GET /ghost/list'], new Set(['GET /a']))).toEqual(['GET /ghost/list'])
  })

  it('真实接口未被 mock 不算失败，只统计', () => {
    expect(missingKeys(['GET /a'], new Set(['GET /a', 'GET /b']))).toEqual([])
  })
})

describe('mock 契约（真实项目）', () => {
  it('扫描结果非空，且每个声明的接口键都能在 src/api 中找到', () => {
    const { keys, dynamic } = scanDir(API_DIR)
    // 扫描规则失效时集合为空，检查会静默通过，因此先断言非空
    expect(keys.size).toBeGreaterThan(0)
    const declared = Object.keys(collectHandlers())
    const unmocked = [...keys].filter((key) => !declared.includes(key)).length
    console.info(`[契约] 接口 ${keys.size} 个；动态路径 ${dynamic} 处未检查；未被 mock ${unmocked} 个`)
    expect(missingKeys(declared, keys)).toEqual([])
  })
})
