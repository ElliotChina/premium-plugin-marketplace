import { describe, expect, it } from 'vitest'
import { findLeakedModules, noMockInBundle } from '../../build/no-mock-in-bundle'

// TODO(project)：与守卫的 mockDir 保持一致
const MOCK = /[\\/]src[\\/]mock[\\/]/

describe('构建守卫', () => {
  it('mock 模块仍有输出内容时判为泄漏', () => {
    expect(findLeakedModules([{ id: '/app/src/mock/index.ts', renderedLength: 120 }], MOCK)).toEqual([
      '/app/src/mock/index.ts',
    ])
  })

  it('mock 模块被裁剪为空时不算泄漏', () => {
    expect(findLeakedModules([{ id: '/app/src/mock/index.ts', renderedLength: 0 }], MOCK)).toEqual([])
  })

  it('非 mock 模块不参与判断', () => {
    expect(findLeakedModules([{ id: '/app/src/views/a.vue', renderedLength: 999 }], MOCK)).toEqual([])
  })

  it('发现泄漏时构建报错', () => {
    type GenerateBundle = (this: { error(message: string): never }, options: unknown, bundle: unknown) => void
    const generateBundle = noMockInBundle(MOCK).generateBundle as unknown as GenerateBundle
    const bundle = { 'app.js': { type: 'chunk', modules: { '/app/src/mock/index.ts': { renderedLength: 10 } } } }
    const context = {
      error: (message: string): never => {
        throw new Error(message)
      },
    }
    expect(() => generateBundle.call(context, {}, bundle)).toThrow('no-mock-in-bundle')
  })
})
