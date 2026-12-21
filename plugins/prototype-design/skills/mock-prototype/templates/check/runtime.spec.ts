import axios, { type InternalAxiosRequestConfig } from 'axios'
import { describe, expect, it, vi } from 'vitest'
import { installMock } from '../../src/mock'
import { defaultResponse } from '../../src/mock/defaults'
import { isMockEnabled } from '../../src/mock/flag'
import { mergeHandlers } from '../../src/mock/registry'
import { createMockAdapter, envelope } from '../../src/mock/route'
import { parseQuery, toMockKey } from '../../src/mock/router'

// TODO(project)：路径按项目目录调整。信封由 route.ts 的 envelope 决定，断言里不写死成功码。每个用例对应 CONVENTIONS.md 第 11 节的一行。
const silent = { info: () => {}, warn: () => {} }
const config = (method: string, url: string, extra: Record<string, unknown> = {}) =>
  ({ method, url, ...extra }) as unknown as InternalAxiosRequestConfig

describe('开关', () => {
  it('未设置或为空即关闭，"true" 即开启', () => {
    expect(isMockEnabled(undefined)).toBe(false)
    expect(isMockEnabled('')).toBe(false)
    expect(isMockEnabled('true')).toBe(true)
  })

  it.each(['false', '1', 'TRUE', 'ture'])('非法取值 %s 启动即报错', (raw) => {
    expect(() => isMockEnabled(raw)).toThrow('开关取值无效')
  })
})

describe('接口键', () => {
  it.each([
    ['get', '/a/b', 'GET /a/b'],
    ['POST', 'a/b', 'POST /a/b'],
    ['GET', '/a/b/?x=1', 'GET /a/b'],
    ['GET', 'http://h:8080/a/b?x=1#f', 'GET /a/b'],
    ['DELETE', '/a/b/', 'DELETE /a/b'],
    ['GET', '/', 'GET /'],
  ])('%s %s → %s', (method, url, key) => {
    expect(toMockKey(method, url)).toBe(key)
  })

  it('查询串按名取值', () => {
    expect(parseQuery('/a?pageNo=2&name=x')).toEqual({ pageNo: '2', name: 'x' })
  })
})

describe('处理器合并', () => {
  it('同一接口键重复声明时报错，并指出该键', () => {
    expect(() => mergeHandlers({ 'GET /x': () => 1 }, { 'GET /x': () => 2 })).toThrow('GET /x')
  })
})

describe('默认响应', () => {
  it.each<[string, unknown]>([
    ['GET /item/page-count', {}],
    ['GET /item/summary', {}],
    ['GET /item/page', { list: [], total: 0 }],
    ['GET /item/list', []],
    ['GET /item/simple-list', []],
    ['GET /item/count', 0],
    ['GET /item/detail-count', 0],
    ['GET /item/detail', null],
  ])('%s', (key, value) => {
    expect(defaultResponse(key)).toEqual(value)
  })
})

describe('适配器', () => {
  it('命中处理器时返回其结果，并包装为信封', async () => {
    const adapter = createMockAdapter({ 'GET /x': () => ({ id: 1 }) }, { logger: silent })
    const res = await adapter(config('get', '/x'))
    expect(res.status).toBe(200)
    expect(res.data).toEqual(envelope({ id: 1 }))
  })

  it('未命中的 GET 返回默认结构，并只告警一次', async () => {
    const logger = { info: vi.fn(), warn: vi.fn() }
    const adapter = createMockAdapter({}, { logger })
    const first = await adapter(config('get', '/item/page'))
    await adapter(config('get', '/item/page'))
    expect(first.data).toEqual(envelope({ list: [], total: 0 }))
    expect(logger.warn).toHaveBeenCalledTimes(1)
  })

  it('未命中的写请求返回成功、不保存，并只告警一次', async () => {
    const logger = { info: vi.fn(), warn: vi.fn() }
    const adapter = createMockAdapter({}, { logger })
    const first = await adapter(config('post', '/x/save'))
    await adapter(config('post', '/x/save'))
    expect(first.data).toEqual(envelope(null))
    expect(logger.warn).toHaveBeenCalledTimes(1)
  })

  it('处理器拿到合并后的查询参数，请求体已解析为对象', async () => {
    let seen: unknown
    const adapter = createMockAdapter(
      {
        'POST /x/save': (req) => {
          seen = req
          return null
        },
      },
      { logger: silent },
    )
    await adapter(config('post', '/x/save?from=url', { params: { pageNo: 2 }, data: '{"name":"a"}' }))
    expect(seen).toEqual({ key: 'POST /x/save', query: { from: 'url', pageNo: '2' }, body: { name: 'a' } })
  })
})

describe('安装', () => {
  it('开关关闭时不替换适配器', () => {
    const client = axios.create()
    const before = client.defaults.adapter
    installMock(client, undefined)
    expect(client.defaults.adapter).toBe(before)
  })

  it('开关开启时先执行 prepare，再替换适配器', () => {
    const client = axios.create()
    const before = client.defaults.adapter
    const prepare = vi.fn()
    installMock(client, 'true', { prepare, logger: silent })
    expect(prepare).toHaveBeenCalledTimes(1)
    expect(client.defaults.adapter).not.toBe(before)
  })

  it('开关非法时启动即报错', () => {
    expect(() => installMock(axios.create(), 'ture')).toThrow('开关取值无效')
  })
})
