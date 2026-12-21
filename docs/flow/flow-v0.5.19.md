# 流程图快照 · v0.5.19（需求/研发边界：PRD 只写业务口径，defaults V1.16）

| 项 | 值 |
|---|---|
| 版本 | v0.5.19 |
| 日期 | 2026-12-21 |
| 来源 | 用户拍板：不要把开发的活干了——需求设计不替代研发字段设计；模板去研发化 + 示例入库 |
| 上一版 | [flow-v0.5.17.md](flow-v0.5.17.md) |
| skill 文本指纹（除 CHANGELOG） | c85a6c526069 |
| 流程本体 | **编写组织方式重构** —— 步骤不变，模块 06 从「按维度分章（6.1~6.5）」改为「公共层 + 每功能一节自包含」 |

## ① 本版增量

| 类型 | 内容 | 落在哪 |
|---|---|---|
| 🔶 重构 | 6.1 公共层：端到端总流程 / 页面与功能映射（页面数据来源 + 承载功能列）/ 公共规则与状态（2+ 功能共用才写） | `templates/prd-template.md` |
| 🔶 重构 | 6.2 功能明细：每功能一节自包含（描述 / 业务流程 / 交互说明 / 七张分表）——16 维度全覆盖 | 同上 |
| ✅ 新增 | 原文 + 角标：规则/异常表内写完整原文，[BR]/[EX] 仅作追溯，只写编号计异常 | cli `checkV15FunctionUnits` |
| ✅ 新增 | 分表齐全校验：四小节 + ①~⑥ 分表（⑦ 提醒），空表异常，N/A 行合规，「本功能无额外细节」豁免 | cli |
| 🔶 变化 | 原型覆盖校验锚点：交互实体清单 → 页面与功能映射表（原型实存 + 待补状态 + 页面数据来源空检） | cli `checkV15Prototype` |
| 🔶 兼容 | V1.14 五小节结构与更旧结构双兼容，旧 PRD 不强制迁移 | cli 分支判定 |

## ② 增量

- 模板：①/⑥/⑦ 表去研发化列名 + 06 开头边界红线
- cli：疑似接口路径 notes
- examples/功能自包含示例-查询账号.md 入 skill

## ③ 细节表

| 节点 | 权威文件 | 位置 |
|---|---|---|
| 需求/研发边界 | `skills/prd-workspace/defaults.md` | §3（V1.16）+ §13「需求/研发边界」行 |
| 填写样例 | `skills/prd-workspace/examples/功能自包含示例-查询账号.md` | 全文 |
| 模板结构 | `skills/prd-workspace/templates/prd-template.md` | 模块 06 全节 |
| 机械校验 | `bin/cli.js` | `checkV15Prototype` / `checkV15FunctionUnits` / `checkSection06`（v15 分支） |
| 编写引导 | `skills/prd-workspace/SKILL.md` | §6.1 V1.15 条款 |
| 原文+角标引导 | `templates/globals/business-rules.md` / `exception-catalog.md` | 文件头 PRD 引用行 |
