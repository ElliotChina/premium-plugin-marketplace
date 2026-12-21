import { mergeHandlers } from './registry'
import type { MockHandlers } from './router'

/**
 * 收集 handlers 目录下的所有处理器文件（每个文件 default export 一份 MockHandlers）。
 * 新增文件无需改这里。TODO(project)：目录结构镜像真实接口模块，如 src/api/<模块>/ 对应 handlers/<模块>.ts
 */
// TODO(project)：import.meta.glob 是 Vite 专有写法，其它构建工具的收集方式见 ADAPTING.md 第 3 节
const modules = import.meta.glob<{ default: MockHandlers }>('./handlers/**/*.ts', { eager: true })

export function collectHandlers(): MockHandlers {
  return mergeHandlers(...Object.values(modules).map((m) => m.default))
}
