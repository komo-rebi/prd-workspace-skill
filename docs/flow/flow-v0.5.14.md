# 流程图快照 · v0.5.14（验证期发现②：批量操作三段式）

| 项 | 值 |
|---|---|
| 版本 | v0.5.14 |
| 日期 | 2026-12-18 |
| 来源 | 用户对批量操作的设计要求：不能后台黑盒，必须回显已选 + 逐项可操作性，全不能操作在第一步拦截，最后一步回显本次操作了哪些数据及结果 |
| 上一版 | [flow-v0.5.13.md](flow-v0.5.13.md) |
| 性质 | 交互规范内容变更（defaults V1.12）：无新增步骤，流程本体沿用 v0.5.13；约束落在编写段 S20–S27（模块 10 / 原型 / AC）与 DoR 第 7 项 |
| skill 文本指纹（除 CHANGELOG） | d250aeb57877 |

**一句话结论**：凡对多条记录执行同一动作（批量绑定 / 删除 / 下发 / 启停…），必须按三段式设计——① 选择确认页：回显已选项 + 逐项「支持 / 不支持：具体原因」，全部不可操作则停在本页，用户确认后才进下一步；② 业务操作页：只对可操作项配置参数；③ 结果回显页：逐项对象 + 参数 + 结果，同步显示成功 / 失败，异步显示「已提交」+ 任务入口。缺任一段不得进 DoR（红线 13）。

## ① 本版增量

| 类型 | 内容 | 落在哪 |
|---|---|---|
| ✅ 新增 | **批量操作（三段式）规范**：适用范围、三步必备内容、禁止项（无确认页直接执行 / 静默跳过不可操作项 / 只弹一句「操作成功」）、PRD 落点（模块 10 登记「弹窗（多步向导）」实体；模块 13 至少 3 条 AC：全不可操作拦截 / 部分不可操作 / 结果回显） | `templates/globals/interaction-spec.md`（模板 v1.1） |
| ✅ 新增 | **SKILL §6.1 批量操作条款** + **红线第 13 条** | `SKILL.md` |
| 🔶 变化 | **DoR 第 7 项**加「涉及批量操作的实体已按三段式设计」 | `defaults.md` §7；`references/check-list.md` 五-7 |
| 🔶 变化 | PRD 模板模块 10 增「批量操作」说明 | `templates/prd-template.md` |
| ⚪ 未改 | cli；ui-prototype 技能侧多步弹窗规则 | 下轮 |

## ② 图

流程沿用 [flow-v0.5.13.md](flow-v0.5.13.md)（51 步 / 9 段，HTML 全图 [flow-current.html](flow-current.html)）。本版约束的落点：

```mermaid
flowchart LR
  S20["S20–S23 编写模块<br/>模块 07 功能表「用户反馈」<br/>写同步 / 异步口径"] --> S24["S24 交互实体清单<br/>批量操作 = 弹窗（多步向导）一行"]
  S24 --> S25["S25 低保真原型<br/>三步：选择确认 → 业务操作 → 结果回显"]
  S25 --> S26["S26 copy.md<br/>三步内全部小字逐条决策"]
  S26 --> S27["S27 prd check<br/>原型覆盖：向导实体有文件"]
  S27 --> G1["G1 ≥ 80 → 拆片"]
  DOR["DoR 第 7 项<br/>批量操作三段式齐全（红线 13）"] -.-> G4["G4 DoR 准入"]
  classDef new fill:#fff3e0,stroke:#ef6c00,color:#e65100
  class S24,S25,DOR new
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 节点 | 权威文件 | 位置 |
|---|---|---|
| 三段式每步必备内容、禁止项、PRD 落点 | `skills/prd-workspace/templates/globals/interaction-spec.md` | 「批量操作（三段式，V1.12）」 |
| 编写期约束（实体登记方式、AC 三种情形） | `skills/prd-workspace/SKILL.md` | §6.1 批量操作条款 |
| 红线第 13 条 | `skills/prd-workspace/SKILL.md` | §11 |
| DoR 第 7 项 | `skills/prd-workspace/defaults.md` / `references/check-list.md` | defaults §7；check-list 五-7 |
| PRD 模板说明 | `skills/prd-workspace/templates/prd-template.md` | 模块 10 说明块 |
