#!/usr/bin/env node
/**
 * 只检查 mock 相关的静态类型错误（命令行入口，判定逻辑见 typecheck-judge.mjs）。
 * 全量检查通常有大量既存错误，直接看输出会淹没 mock 的问题，所以按路径筛选。
 * 检查没有正常结束（崩溃、内存不足）时必须失败，不能因为没有报错行就放行。
 *
 * 环境变量：
 *   TYPECHECK_CMD  检查命令，默认 `npx tsc --noEmit --pretty false`
 *   MOCK_PATHS     mock 相关路径片段，逗号分隔，默认 `src/mock/,tests/mock/`
 */
import { spawnSync } from 'node:child_process'
import { judgeTypecheck } from './typecheck-judge.mjs'

const command = process.env.TYPECHECK_CMD || 'npx tsc --noEmit --pretty false'
const mockPaths = (process.env.MOCK_PATHS || 'src/mock/,tests/mock/')
  .split(',')
  .map((p) => p.trim())
  .filter(Boolean)

const result = spawnSync(command, { shell: true, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
const verdict = judgeTypecheck(
  {
    status: result.status,
    signal: result.signal,
    error: result.error,
    output: `${result.stdout ?? ''}${result.stderr ?? ''}`,
  },
  mockPaths,
)

if (!verdict.ok) {
  console.error(`[check-mock-types] ${verdict.message}`)
  if (verdict.tail) console.error(verdict.tail)
  process.exit(1)
}
console.log(`[check-mock-types] ${verdict.message}`)
