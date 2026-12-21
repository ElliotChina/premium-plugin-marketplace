/**
 * mock 开关只接受显式取值：未设置或为空即关闭，"true" 即开启，其它任何值直接报错。
 * 不做宽松解析：拼写错误（如 "ture"）若被当作关闭，演示时会悄悄连到真实环境，问题很难发现。
 * TODO(project)：环境变量从哪里读由构建工具决定，这里只接收读到的字符串。
 */
export function isMockEnabled(raw: string | undefined): boolean {
  if (raw === undefined || raw === '') return false
  if (raw === 'true') return true
  throw new Error(`[mock] 开关取值无效：${JSON.stringify(raw)}。合法取值：不设置，或 "true"。`)
}
