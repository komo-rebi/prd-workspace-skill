# 流程图快照 · v0.5.16（细节清单与页面数据来源，defaults V1.13）

| 项 | 值 |
|---|---|
| 版本 | v0.5.16 |
| 日期 | 2026-12-21 |
| 来源 | 用户要求：需求文档要写到细节（数据来源、下拉匹配逻辑、计算公式、状态切换条件、按钮出现与可点条件、弹窗步骤与状态、策略、骨架 vs 可变等），细节跟在功能下面不另立章节，不能只靠提示词约束 AI 要模板 + 脚本校验；新页面要先讲数据来源再讲功能 |
| 上一版 | [flow-v0.5.15.md](flow-v0.5.15.md) |
| skill 文本指纹（除 CHANGELOG） | 3dfb6ffa532a |
| 流程本体 | **无变化** —— 编写段 S20–S27 内的产出物细化（模块 07 加细节清单、模块 10 页面小节加数据来源行），不新增步骤 |

## ① 本版增量

| 类型 | 内容 | 落在哪 |
|---|---|---|
| ✅ 新增 | **页面数据来源行**：模块 10 每个页面小节第一行——页面内每个数据区的来源接口 / 查询条件 / 状态域划分；新页面先讲数据再讲功能；缺失计异常 | `templates/prd-template.md` 模块 10；cli `checkPrototypeCoverage` |
| ✅ 新增 | **功能级细节清单**：模块 07 每个功能卡主表后跟细节表（FD 编号，9 维度枚举，必查 2 维度，状态 明确 / 待拍板 / 不适用，「无额外细节」豁免）；缺表 / 空表 / 枚举外维度计异常，必查维度缺失等计提醒，release 期待拍板计异常 | `templates/prd-template.md` 模块 07；cli 新增 `checkDetailMatrix` |
| 🔶 变化 | DoR 第 7 项追加细节要求；§13 增「页面数据来源」「功能级细节清单」两行配置 | `defaults.md`（V1.13） |
| 🔶 变化 | §6.1 编写顺序条款（先页面数据来源再功能；逐维度引导）+ 红线第 14 条（细节缺失不得进评审） | `SKILL.md` |
| 🔶 变化 | 结构检查清单加细节完整项 | `references/check-list.md` |

## ② 图（编写段局部）

```mermaid
flowchart LR
  S20["S20–S23 模块编写"] --> PG["页面小节（模块 10）<br/>第一行：页面数据来源<br/>数据区来源 / 状态域划分"]
  PG --> FN["功能卡（模块 07）<br/>主表 → 细节清单表<br/>9 维度 · FD 编号 · 必查 2 维度"]
  FN --> CP["copy.md（S26）<br/>文案维度引 CP 编号"]
  CP --> CHK["prd check<br/>缺清单 / 枚举外 / 页面无数据来源 = 异常<br/>必查缺失 / 编号不规范 = 提醒<br/>release 期待拍板 = 异常"]
  CHK --> G1["G1 ≥ 80"]
  classDef new fill:#fff3e0,stroke:#ef6c00,color:#e65100
  class PG,FN,CHK new
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 节点 | 权威文件 | 位置 |
|---|---|---|
| 维度枚举 / 必查维度 / 状态 / 编号 / 豁免 | `skills/prd-workspace/defaults.md` | §13「页面数据来源」「功能级细节清单」（V1.13） |
| 模板结构（细节清单表 + 页面数据来源行） | `skills/prd-workspace/templates/prd-template.md` | 模块 07 / 模块 10 |
| 机械校验规则 | `bin/cli.js` | `checkDetailMatrix` / `checkPrototypeCoverage`（页面数据来源） |
| 编写顺序与引导要点 | `skills/prd-workspace/SKILL.md` | §6.1（V1.13 条款）/ §11 红线 14 |
| 新增维度的维护方式 | defaults §13 配置行说明 | 三处同步：defaults / 模板注释 / cli 常量 |
