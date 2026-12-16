# 流程图快照 · v0.5.4（渐进式披露原则）

| 项 | 值 |
|---|---|
| 版本 | v0.5.4 |
| 日期 | 2026-12-15 |
| 上一版 | [flow-v0.5.3.md](flow-v0.5.3.md) |
| 性质 | 流程本体只增一条输出原则；图沿用 [flow-v0.5.2.md](flow-v0.5.2.md) 主干全图（§2.1~2.9） |
| skill 文本指纹（除 CHANGELOG） | 2506f0905420 |

**一句话结论**：skill 新增「渐进式披露」话术原则（先结论/目录，细节按需展开），流程图页面与快照改为一层结论 + 折叠细节。

## ① 本版增量（要点）

| 类型 | 内容 | 落在哪 |
|---|---|---|
| ✅ 新增原则 | **渐进式披露**：先给结论、目录或摘要，细节按需展开（折叠块 / 等用户点开或追问）；禁止把全部规则、全部字段、全部文件内容一次平铺。用户关注某环节时再展开那一层 | `SKILL.md` §10.4 话术总原则 |
| 🔶 页面排版 | `flow-current.html` 默认只显示「一页速览（目录）+ 11 个折叠标题」；README 流程图节主干总图与发版规则进 `<details>` | `docs/flow/flow-current.html`、`README.md` |
| 🔶 快照排版 | 本文件起快照采用「元信息 + 一句话结论 + 要点表在前，细节折叠」；**历史快照 v0.5.2 / v0.5.3 不改**（留存不可变） | `docs/flow/flow-v0.5.4.md` |
| ➖ 移除 | 无 | — |

<details>
<summary>展开：为什么历史快照不改（留存规则）</summary>

- 快照的价值在「不可变」：v0.5.2 的文件永远描述 v0.5.2 当时的样子，排版规则变化只从新快照开始生效
- preflight 只锁**最新快照**的 skill 文本指纹；旧快照的指纹值保留原样即历史证明
- 若改旧快照排版，会让「当时长什么样」失真，等于把版本史抹平

</details>

## ② 图（本版变更点）

主干全图见 [flow-v0.5.2.md](flow-v0.5.2.md)。本版只加一处输出行为（黄=变化，绿=新增）：

```mermaid
flowchart LR
  A["任何给用户的输出<br/>（汇报 / 检查清单 / 流程图页面 / 文档）"] --> B{"默认只给一层"}
  B --> C["结论 / 目录 / 摘要<br/>+ 可展开入口"]
  C --> D{"用户点开或追问<br/>某个环节？"}
  D -- "否" --> E["停在这一层，不刷屏"]
  D -- "是" --> F["展开该环节细节<br/>（折叠块 / 逐层深入）"]
  F --> D
  class C,E added
  class D changed
  classDef added fill:#e8f5e9,stroke:#2e7d32,color:#1b5e20
  classDef changed fill:#fff8e1,stroke:#f9a825,color:#6d4c00
  classDef ask fill:#fff8e1,stroke:#f9a825
```

## ③ 细节（折叠）

<details>
<summary>展开：条款原文位置与本版改动文件</summary>

| 项 | 权威文件 | 位置 |
|---|---|---|
| 渐进式披露原则（原文） | `skills/prd-workspace/SKILL.md` | §10.4 话术总原则 新增条目 |
| 版本号 | `package.json`、`package-lock.json`、`skills/prd-workspace/CHANGELOG.md` 顶部 | v0.5.4 |
| 流程图索引 | `docs/flow/README.md` | 索引顶部 v0.5.4 行 |
| README 标注与总图折叠 | `README.md` | 「工作流程图」节 |
| HTML 折叠版 | `docs/flow/flow-current.html` | 标题/胶囊「当前快照 v0.5.4」、一页速览、11 个 details |
| preflight 断言 | `bin/cli.js` | 流程图留存断言（无新增，沿用 v0.5.3 九项 + 指纹锁） |

</details>
