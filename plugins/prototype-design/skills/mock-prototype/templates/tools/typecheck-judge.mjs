/**
 * 静态检查门禁的判定逻辑（纯函数，便于单测）。
 * 输入一次检查命令的执行结果，返回是否通过及原因。
 *
 * 只有两种情况算「正常结束」：退出 0 且无诊断行，或退出非 0 且有诊断行。
 * 其余情况（崩溃、内存不足、被信号终止）一律视为未通过。
 */

// 诊断行形如 "file(1,1): error TS2322: ..." 或 "file:1:1 - error TS2322"，两者都含 "error TSxxxx"
const DIAGNOSTIC = /error TS\d+/

/**
 * @param {{ status: number | null, signal?: string | null, error?: Error | null, output: string }} run
 * @param {string[]} mockPaths mock 相关路径片段，如 'src/mock/'
 * @returns {{ ok: boolean, message: string, tail?: string }}
 */
export function judgeTypecheck({ status, signal, error, output }, mockPaths) {
  const diagnostics = output.split('\n').filter((line) => DIAGNOSTIC.test(line))
  const finished = !error && status !== null && (status === 0 ? diagnostics.length === 0 : diagnostics.length > 0)
  if (!finished) {
    const reason = error?.message ?? (status === null ? `被信号 ${signal} 终止` : `退出码 ${status}`)
    return { ok: false, message: `检查没有正常结束（${reason}），不能视为通过。`, tail: output.slice(-2000) }
  }

  const normalize = (line) => line.replace(/\\/g, '/')
  const mockErrors = diagnostics.filter((line) => mockPaths.some((p) => normalize(line).includes(p)))
  if (mockErrors.length > 0) {
    return { ok: false, message: `mock 相关类型错误 ${mockErrors.length} 处：\n${mockErrors.join('\n')}` }
  }
  return { ok: true, message: `mock 相关检查通过（已忽略既存基线 ${diagnostics.length} 行）` }
}
