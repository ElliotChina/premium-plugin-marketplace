/** 处理器看到的请求视图，不直接接触 axios 配置。 */
export interface MockRequest {
  /** 接口键，形如 `GET /product/page` */
  key: string
  /** 查询参数：URL 查询串与 axios 的 params 合并，值统一为字符串 */
  query: Record<string, string>
  /** 请求体：JSON 字符串已解析为对象 */
  body: unknown
}

/** 处理器返回业务数据本身（不含响应信封），可以返回 Promise */
export type MockHandler = (req: MockRequest) => unknown
export type MockHandlers = Record<string, MockHandler>

/** 生成接口键。声明端与匹配端只用这一个函数，写法不同也能对上。 */
export function toMockKey(method: string, url: string): string {
  let path = url.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]+/i, '')
  path = path.split(/[?#]/)[0]
  if (!path.startsWith('/')) path = `/${path}`
  if (path.length > 1) path = path.replace(/\/+$/, '') || '/'
  return `${method.toUpperCase()} ${path}`
}

/** 解析 URL 中的查询串；不用 Object.fromEntries 直接展开，避免依赖 DOM.Iterable 类型库 */
export function parseQuery(url: string): Record<string, string> {
  const search = url.split('#')[0].split('?')[1] ?? ''
  const out: Record<string, string> = {}
  new URLSearchParams(search).forEach((value, name) => {
    out[name] = value
  })
  return out
}

/** JSON 字符串形式的请求体解析为对象；解析失败则原样保留 */
export function parseBody(data: unknown): unknown {
  if (typeof data !== 'string') return data
  try {
    return JSON.parse(data)
  } catch {
    return data
  }
}
