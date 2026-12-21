import type { Plugin } from 'vite'

export interface RenderedModuleInfo {
  id: string
  /** 模块在产物中保留的字节数；0 表示已被摇树裁掉，不算进入产物 */
  renderedLength: number
}

/** 仍有输出内容、且来自 mock 目录的模块即为泄漏 */
export function findLeakedModules(modules: RenderedModuleInfo[], mockDir: RegExp): string[] {
  return modules.filter((m) => m.renderedLength > 0 && mockDir.test(m.id)).map((m) => m.id)
}

/**
 * 按模块来源检查产物，而不是搜索字符串：压缩与转义会改变文本，字符串扫描容易漏。
 * TODO(project)：mockDir 按项目的 mock 目录调整；非 Vite 构建的写法见 ADAPTING.md 第 3 节。
 */
export function noMockInBundle(mockDir: RegExp = /[\\/]src[\\/]mock[\\/]/): Plugin {
  return {
    name: 'no-mock-in-bundle',
    apply: 'build',
    generateBundle(_options, bundle) {
      for (const item of Object.values(bundle)) {
        if (item.type !== 'chunk') continue
        const modules = Object.entries(item.modules).map(([id, m]) => ({ id, renderedLength: m.renderedLength }))
        const leaked = findLeakedModules(modules, mockDir)
        if (leaked.length > 0) {
          this.error(`[no-mock-in-bundle] 生产产物包含 mock 模块：\n${leaked.join('\n')}`)
        }
      }
    },
  }
}
