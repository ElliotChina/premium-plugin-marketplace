import type { AxiosInstance } from 'axios'
import { collectHandlers } from './collect'
import { isMockEnabled } from './flag'
import { createMockAdapter, type MockAdapterOptions } from './route'

export interface InstallMockOptions extends MockAdapterOptions {
  /** 开关开启后、接管请求前执行，例如注入假登录态、关闭遥测与实时推送 */
  prepare?: () => void
}

/** 开关关闭时什么都不做，请求照常走真实网络。 */
export function installMock(client: AxiosInstance, raw: string | undefined, options: InstallMockOptions = {}): void {
  if (!isMockEnabled(raw)) return
  options.prepare?.()
  client.defaults.adapter = createMockAdapter(collectHandlers(), options)
}
