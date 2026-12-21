import { describe, expect, it } from 'vitest'
import { judgeTypecheck } from '../../scripts/typecheck-judge.mjs'

// 对应 CONVENTIONS.md 第 11 节「静态检查门禁」的五行
const MOCK_PATHS = ['src/mock/', 'tests/mock/']
const MOCK_ERROR = 'src/mock/handlers/product.ts(3,5): error TS2322: Type "string" is not assignable to type "number".'
const OTHER_ERROR = 'src/views/order.ts(1,1): error TS2304: Cannot find name "foo".'

describe('静态检查门禁的判定', () => {
  it('mock 路径下有错误时失败，并列出该错误', () => {
    const verdict = judgeTypecheck({ status: 2, output: `${MOCK_ERROR}\n${OTHER_ERROR}` }, MOCK_PATHS)
    expect(verdict.ok).toBe(false)
    expect(verdict.message).toContain(MOCK_ERROR)
  })

  it('只有其它路径的错误时通过，并报告忽略的基线行数', () => {
    const verdict = judgeTypecheck({ status: 2, output: OTHER_ERROR }, MOCK_PATHS)
    expect(verdict.ok).toBe(true)
    expect(verdict.message).toContain('已忽略既存基线 1 行')
  })

  it('没有错误时通过', () => {
    expect(judgeTypecheck({ status: 0, output: '' }, MOCK_PATHS).ok).toBe(true)
  })

  it('非零退出且没有诊断行（崩溃、内存不足）时失败', () => {
    const verdict = judgeTypecheck({ status: 134, output: 'FATAL ERROR: Reached heap limit' }, MOCK_PATHS)
    expect(verdict.ok).toBe(false)
  })

  it('被信号终止时失败', () => {
    const verdict = judgeTypecheck({ status: null, signal: 'SIGKILL', output: '' }, MOCK_PATHS)
    expect(verdict.ok).toBe(false)
    expect(verdict.message).toContain('被信号 SIGKILL 终止')
  })
})
