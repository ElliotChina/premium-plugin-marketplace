# 模板（可选的参考实现）

本目录是 **TypeScript + Vite + axios** 的参考实现，用来加快第一次落地。它不是规范。

- 规范是 `../CONVENTIONS.md`：行为约定与一致性用例。
- 模板中的提示文案为中文，换成项目语言只需改字符串，逻辑不变。

## 文件与放置位置

| 文件 | 作用 | 建议放置 |
|---|---|---|
| `runtime/flag.ts` | 开关解析 | `src/mock/` |
| `runtime/router.ts` | 接口键、请求视图、查询与请求体解析 | `src/mock/` |
| `runtime/registry.ts` | 处理器合并与重复检测 | `src/mock/` |
| `runtime/defaults.ts` | 默认响应规则 | `src/mock/` |
| `runtime/route.ts` | axios 适配器 | `src/mock/` |
| `runtime/index.ts` | 对外入口 `installMock` | `src/mock/` |
| `runtime/collect.ts` | 收集 `handlers/` 下的处理器 | `src/mock/` |
| `guard/no-mock-in-bundle.ts` | 生产构建守卫（Vite 插件） | `build/` |
| `check/runtime.spec.ts` | 运行时单测（覆盖一致性用例） | `tests/mock/` |
| `check/contract.spec.ts` | 契约检查 | `tests/mock/` |
| `check/guard.spec.ts` | 守卫单测 | `tests/build/` |
| `tools/check-mock-types.mjs` | 静态检查门禁的命令行入口 | `scripts/` |
| `tools/typecheck-judge.mjs` | 门禁的判定逻辑（纯函数，可单测） | `scripts/` |
| `check/typecheck.spec.mjs` | 门禁判定的单测 | `tests/build/` |

spec 中的相对路径按上表布局编写（`tests/`、`src/`、`build/`、`scripts/` 同级）。布局不同时，同步修改 import 与 glob 路径。

## 接入（Vite + TypeScript）

```ts
// 入口文件：开发模式下才加载 mock；生产构建中这段会被裁掉，守卫再兜底一次
// TODO(project)：import.meta.env 是 Vite 专有写法，其它构建工具见 ADAPTING.md 第 3 节
if (import.meta.env.DEV) {
  const { installMock } = await import('./mock')
  installMock(http, import.meta.env.VITE_MOCK, {
    // 可选：开关开启后、接管请求前执行，如注入假登录态、关闭遥测
    prepare: () => {},
  })
}
```

`http` 是项目自己的 axios 实例。入口不支持顶层 `await` 时，把这段包进 async 函数。
生产代码不得静态引用 `src/mock/`（见 `../CONVENTIONS.md` 第 1 节）。

处理器示例（`src/mock/handlers/product.ts`）：

```ts
import type { MockHandlers } from '../router'

// 数据全部虚构，并尽量绑定到项目接口的类型上
const PRODUCTS = [{ id: 1, name: '示例商品' }]

export default {
  'GET /product/page': () => ({ list: PRODUCTS, total: PRODUCTS.length }),
  // [stub] 接口尚未实现，由原型临时提供数据
  'POST /product/save': () => null,
} satisfies MockHandlers
```

## 守卫自检（接入或修改守卫后做）

1. 建一个故意引用 mock 的入口。用副作用引用，防止摇树把 mock 代码裁掉：

```ts
import { installMock } from '../src/mock'
;(globalThis as { __mock?: unknown }).__mock = installMock
```

2. 用生产构建打这个入口：构建必须失败，报错列表中应包含 mock 目录下的模块。
3. 再打一个不引用 mock 的入口：构建必须通过，产物中不含 mock 代码。

只 `export` 而不使用的写法无效，原因见 `../CONVENTIONS.md` 第 7 节。

## 需要按项目调整的地方

需要按项目调整的地方标有 `TODO(project)`，用 `grep -rn "TODO(project)" .` 查找。检查脚本的检查命令与 mock 路径通过环境变量 `TYPECHECK_CMD`、`MOCK_PATHS` 配置，见 `tools/check-mock-types.mjs` 文件头注释。模板使用 Vite 专有写法（`import.meta.env`、`import.meta.glob`）和 vitest（spec 从 `vitest` 导入），换构建工具或测试框架时同步替换。

## 当前不支持的情况

- **路径参数**（如 `/items/:id`）：不做模式匹配。改用查询参数，或为每个样例路径单独声明。契约检查将含 `${}` 的地址计入动态路径统计，不参与比对。
- **按请求体返回不同结果**：在处理器内部判断 `req.body`。
- **流式响应、文件上传与下载**：未覆盖。
- **契约检查的写法**：只识别 `get`、`post`、`put`、`patch`、`delete` 方法，地址为字符串字面量（含相对路径）。封装方法（如 `download`）与变量拼接的地址不被识别；接口封装写法不同时需要改正则，漏识别的接口需要人工确认。
