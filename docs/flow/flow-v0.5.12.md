# 流程图快照 · v0.5.12（流程前移 + 门禁评分卡 + 终点定界）

| 项 | 值 |
|---|---|
| 版本 | v0.5.12 |
| 日期 | 2026-12-18 |
| 来源 | 基于上一发版 commit a22e2fa 之后的工作区变更（用户看完《需求设计工作流节点图》拍板） |
| 上一版 | [flow-v0.5.11.md](flow-v0.5.11.md) |
| 性质 | 流程结构变更（defaults V1.10）：主干重排为 9 段，终点收口到「研发可开发」，新增 5 道门禁评分卡 |
| skill 文本指纹（除 CHANGELOG） | —（与 v0.5.13 同批封板，指纹以最新快照为准） |

**一句话结论**：主干从「开始需求设计」到「研发可开发」定为 50 步 / 9 段 / 5 道门禁评分卡（G1~G5，22 个评分点）；验证与业务验收（G6/G7）划为开发期范围外参考。四条拍板：① 等级判断后过大就拆；② 拆片前移到「编写完成 + G1 ≥ 80」，不等基线；③ 每个验收阶段出评分卡，AI 初评、人签字；④ 流程终点 = 发布基线 → 研发可开发。

## ① 本版增量

| 类型 | 内容 | 落在哪 |
|---|---|---|
| ✅ 新增 | **过大拆分阈值**：S09 等级判断后，L3 必拆；L2 功能点 > 8 / 跨系统 ≥ 2 / 交付 > 1 迭代建议拆；拆分清单（子需求编号 / 名称 / 功能点预估 / 依赖 / 建议批次）须用户逐条确认归属后才取号建迭代 | `defaults.md` §2；`SKILL.md` §0 路径表、§4.1 |
| ✅ 新增 | **门禁评分卡 4.1**：G1 编写完成（3 项）· G2 PRD 质量（D1~D10）· G3 切片就绪（4 项）· G4 DoR 准入（2 项）· G5 发布就绪（3 项），100 分制、沿用 §5 分数线、AI 出初评 + 扣分理由、人签字；G6/G7 属开发期；汇总到迭代目录 `scorecard.md` | `defaults.md` §4.1、§13；`templates/scorecard-template.md` |
| 🔶 变化 | **拆片前移**：触发条件改为「编写完成 + `prd check` 草稿态零异常 + G1 ≥ 80」，不再要求基线已建立；验证改按片增量 | `SKILL.md` §8 标题与触发条件；`defaults.md` §13 |
| 🔶 变化 | **DoR 13 → 14 项**：增第 10 项「切片目录清单已用户确认，specs/ 覆盖全部 AC」，原 10~13 顺延为 11~14 | `defaults.md` §7；`references/check-list.md` |
| ✅ 新增 | **流程终点定界**：6.5 发布汇报后流程结束，交付物 = 已发布基线 PRD + `specs/` 切片 + `scorecard.md`（G1~G5）；§8 验证段标「开发期」 | `SKILL.md` §6.5、§8；`defaults.md` §4.1 范围条款 |

## ② 图

主干 9 段（HTML 全图见 [flow-current.html](flow-current.html)，逐步总表见 [flow-v0.5.13.md](flow-v0.5.13.md)）：

```mermaid
flowchart LR
  Z["零 初始化<br/>S01–S07"] --> A["一 定位与拆分<br/>S08–S12<br/>S09 等级 → S10 过大判定 → S11 用户确认归属"]
  A --> B["二 公共材料<br/>S13–S16"] --> C["三 迭代定位<br/>S17–S19"] --> W["编写 模块与原型<br/>S20–S27"]
  W --> G1{"G1 编写完成<br/>≥ 80？"} -->|是| S["拆片 切片就绪<br/>S28–S34"]
  G1 -->|否| W
  S --> G3{"G3 切片就绪"} -->|过| SC["评分 S35–S38"] --> G2{"G2 PRD 质量"}
  G2 -->|过| D["DoR 研发准入<br/>S39–S41"] --> G4{"G4 DoR"} -->|过| R["发布定稿<br/>S42–S50"]
  R --> G5{"G5 发布就绪"} -->|过| T["✅ 研发可开发<br/>S50 基线建立 · 流程终点"]
  T -.-> V["开发期（范围外）<br/>V01–V07 验证与覆盖率 · G6/G7"]
  classDef gate fill:#fff3e0,stroke:#ef6c00,color:#e65100
  classDef term fill:#e8f5e9,stroke:#2e7d32,color:#1b5e20
  classDef dev fill:#eceff1,stroke:#90a4ae,color:#546e7a,stroke-dasharray:4 3
  class G1,G2,G3,G4,G5 gate
  class T term
  class V dev
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 节点 | 权威文件 | 位置 |
|---|---|---|
| 过大拆分阈值 / 拆分清单确认 | `skills/prd-workspace/defaults.md` / `SKILL.md` | defaults §2；SKILL §4.1、红线 11 |
| 门禁评分卡 G1~G5 评分项、否决项、范围条款 | `skills/prd-workspace/defaults.md` | §4.1 |
| 评分卡模板与签字规则 | `skills/prd-workspace/templates/scorecard-template.md` | 全文 |
| 拆片触发前移 / 验证按片增量 | `skills/prd-workspace/SKILL.md` | §8 触发条件 |
| DoR 14 项（第 10 项切片已确认） | `skills/prd-workspace/defaults.md` / `references/check-list.md` | defaults §7 |
| 流程终点条款 | `skills/prd-workspace/SKILL.md` | §6.5 末段 |
| 开发期范围说明（G6/G7） | `skills/prd-workspace/SKILL.md` | §8「验证与覆盖率」段首 |
