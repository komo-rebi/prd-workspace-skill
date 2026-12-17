# 流程图快照 · v0.5.8（PRD 模块 09 拆分：技术设计移出 PRD 基线）

| 项 | 值 |
|---|---|
| 版本 | v0.5.8 |
| 日期 | 2026-12-17 |
| 来源 | 基于上一发版 commit 2d363c6 之后的工作区变更 |
| 上一版 | [flow-v0.5.7.md](flow-v0.5.7.md) |
| 性质 | 流程结构变更：模块 09 瘦身为「业务对象与数据要求」+ 新增研发文档 `tech-design.md`，研发内容移出 PRD 基线 |
| skill 文本指纹（除 CHANGELOG） | 29bd6b47b5f6 |

**一句话结论**：实战发现 PRD 模块 09（原「数据与领域模型定义」）引导产品写实体/聚合/字段类型，实际产出已出现「结构化主数据存关系型数据库」这类技术决策进 PRD 基线；AI 编码按切片直接实现，产品预设的技术方案变成代码，约束研发设计空间。本版把模块 09 收窄为纯业务层，技术设计改由研发在迭代 `tech-design.md` 产出并走技术评审，数据结构变更不回写 PRD 基线。

## ① 本版增量

| 类型 | 内容 | 落在哪 |
|---|---|---|
| 🔶 变化 | 模块 09 改名「业务对象与数据要求」：9.1 业务对象（含关键不变量引 BR 编号）、9.2 业务状态机、9.3 数据业务约束（必填/取值/校验，删「类型」列） | `templates/prd-template.md`（模板 v1.0→v1.1） |
| ✅ 新增 | 迭代目录新增研发文档 `tech-design.md`（PRD 业务输入 / 代码领域模型 / 表结构 / 与全局模型关系 / 变更记录），技术评审后生效 | `templates/tech-design-template.md`（新文件）、SKILL §4.1 |
| 🔶 变化 | PRD 头部硬约束：表结构、字段类型、索引、聚合落码、存储选型由研发产出，PRD 不预设；AI 草案出现技术描述时提示迁出 tech-design.md 并留痕 | `templates/prd-template.md`、SKILL §6.1 |
| 🔶 变化 | C2 收窄为业务对象概念层（新增/删除/合并实体、值对象概念）；聚合归属、上下文边界等落码调整归技术评审，不属 C2 | `defaults.md` 第 11.2 节、SKILL §5.1 |
| 🔶 变化 | DoR 第 6 项改「关键业务对象、数据业务约束及状态变化已经明确（表结构等技术设计不在 PRD 核对范围）」 | `defaults.md` 第 7 节、`references/check-list.md` |
| 🔶 变化 | 数据结构或接口变化 → 技术影响评估，变更落在迭代 tech-design.md，不回写 PRD 基线 | `defaults.md` 第 8 节、`README.md` §十 |
| 🔶 变化 | 模块 09 引导拆双视角：产品建模步骤（只业务层）+ 研发设计步骤（聚合落码/表结构/评审生效） | `references/domain-driven-design.md` |
| 🔶 变化 | 全局 domain-model.md 补责任边界：归属聚合填建议值，技术归属以 tech-design.md 为准 | `templates/globals/domain-model.md` |
| 🔧 工具 | preflight 必备文件清单补 `templates/tech-design-template.md` | `bin/cli.js` |
| 📌 兼容 | 存量迭代不迁移：`prd check` 按文件自身标识核对，老 PRD（v1.0 标识）继续通过；新迭代按新模板走 | `bin/cli.js`（标识机制本身兼容） |

## ② 图（模块 09 分层后的产物流）

```mermaid
flowchart TD
  P["PRD 模块 09 业务对象与数据要求（产品，基线）"] -->|"业务对象/状态机/业务约束"| T
  G["globals/domain-model.md<br/>业务概念层，C2 回填"] --> P
  T["tech-design.md（研发，技术评审后生效）"]
  T --> T1["代码领域模型：聚合/实体/值对象落码"]
  T --> T2["表结构：表/字段/类型/索引/迁移"]
  T -->|"新业务概念提请确认"| G
  T -->|"数据结构变更"| T3["本文件变更表留痕<br/>不回写 PRD 基线"]
  S["切片（specs/REQ-NN）"] -->|"引用 BR/AC（业务层）"| AIC["AI 编码<br/>数据结构以 tech-design.md 评审版为准"]
  T --> AIC
  style T fill:#e8f5e9
  style P fill:#fff8e1
```

**口径**：PRD（黄）= 业务层，产品负责，定基线走变更管理；tech-design.md（绿）= 技术层，研发负责，走技术评审。AI 编码的数据结构输入从「PRD 全部内容」变为「PRD 业务约束 + tech-design.md 评审版」。

## ③ 细节表

| 节点 | 权威文件 | 条款 |
|---|---|---|
| PRD 09 结构与硬约束 | `templates/prd-template.md` | 模块 09 + 头部标识 v1.1 |
| tech-design.md 结构与生效规则 | `templates/tech-design-template.md` | 使用说明 + 变更规则 |
| 新建迭代初始化 tech-design.md | `SKILL.md` | §4.1 第 3 步 |
| 模块 09 编写引导（只业务层，技术描述迁出） | `SKILL.md` | §6.1 |
| C2 边界 | `defaults.md` | 第 11.2 节 |
| DoR 第 6 项 | `defaults.md` / `references/check-list.md` | 第 7 节 |
| 数据结构变更规则 | `defaults.md` / `README.md` | 第 8 节 / §十 |
| 建模步骤双视角 | `references/domain-driven-design.md` | 三、三-b |
| 全局模型责任边界 | `templates/globals/domain-model.md` | 使用说明 |
