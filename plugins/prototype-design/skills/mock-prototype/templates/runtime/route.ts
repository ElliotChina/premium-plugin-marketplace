import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { defaultResponse } from './defaults'
import { parseBody, parseQuery, toMockKey, type MockHandlers, type MockRequest } from './router'

export interface MockLogger {
  info: (message: string) => void
  warn: (message: string) => void
}

export interface MockAdapterOptions {
  logger?: MockLogger
}

const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

/** TODO(project)：项目的响应信封，如 { code, data, msg } 或 { success, result } */
export const envelope = (data: unknown) => ({ code: 0, data, msg: '' })

/** axios 的 params 可能是数字或布尔值，统一转为字符串，与 URL 查询串的形式一致 */
function paramsToQuery(params: unknown): Record<string, string> {
  if (!params || typeof params !== 'object') return {}
  const out: Record<string, string> = {}
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) out[name] = String(value)
  }
  return out
}

/**
 * 返回 axios 适配器。命中处理器则用其结果；未命中时，GET 返回默认结构，写请求返回成功但不保存。
 * 适配器位于传输层，请求拦截器（鉴权头、租户头）照常执行。
 */
export function createMockAdapter(handlers: MockHandlers, options: MockAdapterOptions = {}) {
  const logger: MockLogger = options.logger ?? console
  const logged = new Set<string>()

  // 同一接口键只告警一次，避免列表页反复请求时刷屏
  const log = (level: keyof MockLogger, text: string, key: string) => {
    if (logged.has(key)) return
    logged.add(key)
    logger[level](`[mock] ${text}：${key}`)
  }

  return async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
    const method = (config.method ?? 'get').toUpperCase()
    const url = config.url ?? ''
    const key = toMockKey(method, url)
    const req: MockRequest = {
      key,
      query: { ...parseQuery(url), ...paramsToQuery(config.params) },
      body: parseBody(config.data),
    }

    let data: unknown
    const handler = handlers[key]
    if (handler) {
      data = await handler(req)
      log('info', '命中', key)
    } else if (WRITE_METHODS.has(method)) {
      data = null
      log('warn', '未 mock 的写请求，已返回成功且不保存', key)
    } else {
      data = defaultResponse(key)
      log('warn', '未 mock，已返回默认空结构', key)
    }

    // 只构造拦截器会读取的字段；其余字段演示用不到，因此强转
    return { data: envelope(data), status: 200, statusText: 'OK', headers: {}, config } as unknown as AxiosResponse
  }
}
