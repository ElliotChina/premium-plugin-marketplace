# 外部来源插件清单

本清单记录市场中来自外部仓库的内容,共三节:**外部插件市场推荐**(20 个),可从上游仓库直接安装;**外部插件引用**(3 个)仍由市场配置以远程仓库方式引用;**外部技能引用**(27 个)为内嵌到本地插件的第三方 Skill 副本,由 `.github/workflows/sync-external-skills.yml` 按映射表定时同步。

## 外部插件市场推荐(20 个)

| 插件 | 分类 | 说明 | 上游仓库 |
|------|------|------|----------|
| context7-plugin | 开发 | 实时拉取特定版本的库文档和代码示例 | [upstash/context7](https://github.com/upstash/context7) |
| impeccable | 设计 | 前端设计流畅性:23 个命令 + 反模式检测 | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) |
| chrome-devtools-mcp | 开发 | Chrome DevTools 自动化、调试与性能分析 | [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) |
| mattpocock-skills | 工程 | grilling、TDD、code review、domain modelling 等工程技能(grill 系列与 domain-modeling 已内置至 product-design) | [mattpocock/skills](https://github.com/mattpocock/skills) |
| superpowers | 开发 | TDD、调试、协作模式核心技能库 | [obra/superpowers](https://github.com/obra/superpowers) |
| compound-engineering | 开发 | 头脑风暴、计划、调试、审查的复合工程工作流 | [EveryInc/compound-engineering-plugin](https://github.com/EveryInc/compound-engineering-plugin) |
| ui-ux-pro-max | 设计 | UI/UX 设计智能:样式、色彩、排版、图表数据库 | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) |
| hyperframes | — | HTML 写视频:GSAP 动画、字幕、语音、网页转视频 | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) |
| vue-skills | 开发 | Vue.js 开发技能集 | [vuejs-ai/skills](https://github.com/vuejs-ai/skills) |
| document-skills | 生产力 | Excel、Word、PowerPoint、PDF 文档处理套件 | [anthropics/skills](https://github.com/anthropics/skills) |
| obsidian | 生产力 | Obsidian 知识管理技能 | [kepano/obsidian-skills](https://github.com/kepano/obsidian-skills) |
| marketing-skills | 生产力 | 41 个营销技能:CRO、SEO、广告、定价等 | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) |
| claude-hud | 监控 | 实时状态栏:上下文用量、活跃工具、Agent 进度 | [jarrodwatts/claude-hud](https://github.com/jarrodwatts/claude-hud) |
| agent-browser | 开发 | 浏览器交互自动化:测试、表单、截图、数据提取 | [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) |
| slidev | 生产力 | Slidev 幻灯片创建与演示 | [slidevjs/slidev](https://github.com/slidevjs/slidev) |
| taste-skill | 设计 | 网页设计品味技能集:艺术方向、真实图库参考、浏览器三宽度自查 | [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) |
| ponytail | 工程 | "懒惰资深开发者"提示词:最小改动、复用优先,附审查/审计命令 | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) |
| sepia | 写作 | 去 AI 味写作技能:write/review/refactor/recreate/hemingway 五种操作,叙事架构层修复,含中文校准 | [Nanako0129/sepia](https://github.com/Nanako0129/sepia) |
| security-audit-skill | 安全 | 全代码库安全审计 harness:六阶段猎捕 + 对抗式验证,覆盖云、供应链、LLM 等 15+ 攻击类别,适合重大发布前深度审计 | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) |
| remotion | 开发 | Remotion 官方 Claude Code 插件:用 React 制作视频,涵盖动画、音频、字幕与渲染 | [remotion-dev/claude-code-plugin](https://github.com/remotion-dev/claude-code-plugin) |

## 外部插件引用(3 个,仍在市场中)

| 插件 | 分类 | 说明 | 上游仓库 |
|------|------|------|----------|
| playwright-cli | 开发 | 基于 CLI 的浏览器自动化,token 节省型工作流 | [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli) |
| antd-skill | 开发 | Ant Design v6 组件决策指南与离线 API 查询 | [ant-design/antd-skill](https://github.com/ant-design/antd-skill) |
| shadcn | 设计 | shadcn/ui 组件管理与开发技能 | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) |

## 外部技能引用(27 个,GitHub Actions 定时同步)

以下 Skill 为上游仓库的副本,内嵌在本地插件中,由 `.github/workflows/sync-external-skills.yml` 每周一检查 `.github/sync-skills-mapping.json` 中登记的上游仓库,有变更时自动开 PR 并合并。

| 技能 | 所属插件 | 说明 | 上游仓库 |
|------|----------|------|----------|
| web-design-guidelines | frontend-web | Web 界面设计审查与可访问性审计 | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) |
| composition-patterns | frontend-react | React 组件组合模式最佳实践 | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) |
| react-best-practices | frontend-react | React 性能与正确性最佳实践 | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) |
| react-view-transitions | frontend-react | View Transitions 用法、实现与排错 | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) |
| excalidraw-diagram-generator | excalidraw | 自然语言生成 .excalidraw 图表:流程图、架构图、思维导图等 | [github/awesome-copilot](https://github.com/github/awesome-copilot) |
| draw-io-diagram-generator | drawio | 自然语言生成/编辑/校验 .drawio 图表:流程图、架构图、时序图、ER 图、UML 类图,附模板与 XML 校验脚本 | [github/awesome-copilot](https://github.com/github/awesome-copilot) |
| humanizer-zh | writing | 中文去 AI 味润色:消除空话、重复与模板化表达 | [op7418/humanizer-zh](https://github.com/op7418/humanizer-zh) |
| human-writing | writing | 活人感中文创作与改稿,覆盖知乎、公众号、小说等文体 | [KKKKhazix/human-writing](https://github.com/KKKKhazix/human-writing) |
| grill-me | product-design | 方案拷问入口:调用 grilling 对方案发起多轮追问 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| grill-with-docs | product-design | 拷问方案并同步沉淀 GLOSSARY 术语表与 ADR 决策记录 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| grilling | product-design | 拷问核心逻辑:设计树逐轮追问,直到没有隐含假设 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| domain-modeling | product-design | 领域建模:打磨术语、压测概念边界、维护 GLOSSARY 与 ADR | [mattpocock/skills](https://github.com/mattpocock/skills) |
| improve-codebase-architecture | coding | 扫描代码库找深模块化重构机会,生成 HTML 报告后进入拷问循环 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| codebase-design | coding | 深模块设计共享词汇:module、interface、depth、seam 等七术语与原则 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| implement | coding | spec/ticket 驱动实现:TDD 推进、定期检查、收尾审查并提交 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| tdd | coding | 测试驱动开发参考:好测试标准、接缝先行、反模式与红绿循环纪律 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| research | coding | 后台研究:对照一手信源调查并沉淀带出处的 Markdown 结论 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| diagnosing-bugs | coding | 系统化诊断循环:假设驱动定位难复现 bug 与性能回退的根因 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| prototype | prototype-design | 即抛式 UI 发散对比:3–5 个命名轴变体 + 暗色翻选器,用完即扔 | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| interview-me | product-design | 意图访谈:一次一问附猜测,澄清欠规格需求直至 95% 置信 | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) |
| idea-refine | product-design | 创意打磨:多视角框架生成变体并按标准筛选推敲 | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) |
| frontend-ui-engineering | frontend-web | 生产级可访问响应式 UI 工程技能,配套 references/ 下 WCAG 检查清单 | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) |
| ci-cd-and-automation | devops | CI/CD 流水线自动化:质量门禁、Actions 模板、部署策略与回滚 | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) |
| shipping-and-launch | devops | 生产发布与上线:发布前清单、监控搭设、分阶段发布与回滚 | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) |
| observability-and-instrumentation | devops | 可观测性与插桩:日志、指标、追踪、告警,让生产行为可诊断 | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) |
| performance-optimization | coding | 性能优化:测量定位修复复测,附反模式修复与检查清单 | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) |
| a-stock-data | finance-analysis | A股全栈数据工具包:15 层 87 端点·34 数据源,行情K线/逐笔/研报/资金面/财务/期货/可转债等真实数据接口 | [simonlin1212/a-stock-data](https://github.com/simonlin1212/a-stock-data) |
