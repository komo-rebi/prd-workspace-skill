# 流程图快照 · v0.5.2（基线）

> 快照只读不改：新版本另建 `flow-v<新版本>.md`。

| 项 | 值 |
|---|---|
| 版本 | v0.5.2 |
| 日期 | 2026-12-15 |
| 来源 | git `dc349a9`（skills/prd-workspace 原文） |
| 上一版 | —（基线起点，更早不回填） |
| 快照性质 | **基线**：任务判定 + 能力零~五全流程 + 维护者安装/更新/发版流程 |
| skill 文本指纹（除 CHANGELOG） | c670147f9955 |

## ① 本版增量（基线段）

| 类型 | 内容 |
|---|---|
| ✅ 起点 | 流程图留存起点 = v0.5.2。本文件把 v0.5.2 时点的 skill 文本（`SKILL.md` + `defaults.md` + `references/` + `templates/`）画成可追溯全图，**细枝末节（每条闸门 / 产物 / 决策分级 / 状态机 / 条款锚点）全部上图** |
| ➖ 移除 | 无 |
| 说明 | v0.2 ~ v0.5.1 的流程变化只记在 `CHANGELOG.md`，不回填流程图快照 |

## ② 图

### 2.1 主干总图：任务快速判定（§0）→ 能力零 → 五条执行路径

```mermaid
flowchart TD
  IN(["用户触发<br/>「开始需求设计」/「建个新需求」/「新开一个迭代」<br/>「完善 PRD-xxx」/「检查结构」/「给 PRD 打分」/「拆切片」/「统计覆盖率」"])
  IN --> Q0{"§0 任务快速判定<br/>（判定结果 + 依据必须记入留痕 §5.2）"}
  Q0 -- "意图不明" --> ASK["先问清：新建需求 / 完善已有需求 / 检查现有结构？"]
  ASK --> IN
  Q0 -- "新需求 / 老迭代完善 / 结构检查 / 质量评分 / 开发期" --> K0

  subgraph K0G["能力零：初始化（§1，每次流程第一步）"]
    K0{"requirements/ 存在？"}
    K0 -- "不存在" --> K0A["读 defaults 第 10 节资产清单（8 项文件名）"]
    K0A --> K0B["⚠ 先询问产品名（禁编造 / 禁先生成后补问）"]
    K0B --> K0C["从 templates/globals/ 复制 8 项 → requirements/globals/"]
    K0C --> K0D["生成 requirements/manifest.md（产品名登记用户答复）"]
    K0D --> K0E["汇报初始化结果（话术 §10.1）"]
    K0 -- "存在" --> K0F["校验齐全性：对照 defaults 第 10 节逐项核对 8 项资产"]
    K0F --> K0G2{"缺失项？"}
    K0G2 -- "有" --> K0H["转能力二补建；不阻塞主任务：先记录，按分级决策处理"]
    K0G2 -- "无" --> K0I["通过"]
  end

  K0E --> NEXT
  K0H --> NEXT
  K0I --> NEXT
  NEXT{"按 §0 判定分流"}

  NEXT -- "新需求" --> P1["能力一 启动与需求定位 §2"]
  NEXT -- "老迭代完善" --> P1
  NEXT -- "结构检查" --> P4["能力四 结构检查 §7"]
  NEXT -- "质量评分" --> P5["评分支持 §6.2"]
  NEXT -- "开发期（拆切片/覆盖率）" --> P5B["能力五 §8<br/>前置铁律：必须先完成 ⑤研发准入<br/>（PRD 状态 = 已发布/基线）"]

  P1 --> P2["能力二 公共材料检查与补建 §3"]
  P2 --> P3{"需求落点 §2"}
  P3 -- "全新项目首次需求" --> P3A["先完成能力零初始化 → 建首个迭代（4.1）"]
  P3 -- "已有产品的新需求" --> P3A
  P3 -- "老迭代完善" --> P3B["定位迭代目录 → 变更流程（4.2）"]

  P3A --> P6["编写辅助 §6.1（按模板标识 required 逐模块；每次写盘 ≤3~4 模块）"]
  P3B --> P6
  P6 --> P7["③ 质量评分支持 §6.2 → ⑤ 研发准入 DoR §6.3"]
  P7 --> P8{"研发准入通过？<br/>prd.md 状态 = 已发布（基线）"}
  P8 -- "未过" --> P6
  P8 -- "通过（人确认）" --> P5B
  P5B --> P4B["能力五 拆片 → 验证与覆盖率 → issues 修复循环 → 门禁"]
  P4 --> OUT["输出检查结果清单（正常项 / 异常项 / 建议动作）<br/>异常按 §5 分级决策处理"]

  P4B --> TR
  OUT --> TR
  TR["全程贯穿：决策分级 §5.1（R1~R4 直接执行 / C1~C5 先问用户）<br/>留痕 §5.2：decisions.md + 资产变更表，时间读系统时钟，不攒批"]
```

### 2.2 能力一：需求定位（§2）与等级判断

```mermaid
flowchart TD
  A["用户本次需求（一句话）"] --> B{"用户明确给了迭代编号？"}
  B -- "是" --> B1["直接采用编号，不猜"]
  B -- "否" --> B2["读 manifest.md 迭代列表，按需求内容匹配"]
  B2 --> B3{"匹配结果"}
  B3 -- "唯一迭代" --> B4["向用户确认后定位该迭代"]
  B3 -- "多个 / 没有" --> B5["按新迭代处理（4.1）"]
  B1 --> LV
  B4 --> LV
  B5 --> LV

  LV["需求等级判断（defaults 第 2 节 L1/L2/L3）"] --> LV1{"命中 AI 强制升级规则？<br/>模型决策 / Agent 自主执行 / 工具调用 / 知识库 / 用户数据"}
  LV1 -- "命中" --> LV2["最低按专项评审处理，不得归 L1"]
  LV1 -- "未命中" --> LV3["给 L1/L2/L3 建议"]
  LV2 --> LV4["等级存疑属 C4 → 问用户"]
  LV3 --> LV4
  LV4 --> OUT["留痕：定位结果（新迭代 / 哪个老迭代 / 等级建议）写入该迭代 decisions.md"]
```

### 2.3 能力二：公共材料检查与补建（§3，8 项资产逐项三结果）

```mermaid
flowchart TD
  S(["每次流程启动必做；编写 PRD 中发现新名词/新规则/新异常时再次触发（回填）"]) --> C0["逐一检查 8 项（文件名以 defaults 第 10 节为准）：<br/>glossary / domain-model / exception-catalog / interaction-spec /<br/>business-rules / product-background / nfr / acceptance-standards"]
  C0 --> R1{"该项检查结果"}
  R1 -- "齐全且无需更新" --> SKIP["跳过"]
  R1 -- "缺失或需更新 · 属简单决策" --> CHK["对照 defaults 第 11.1 节 R1~R4"]
  R1 -- "属复杂决策" --> CHK2["对照 defaults 第 11.2 节 C1~C5"]

  CHK -- "命中 R1~R4" --> DOD["直接补建/更新 → 留痕（decisions.md + 资产文件尾部变更表）→ 继续"]
  CHK -- "未命中" --> CHK2
  CHK2 -- "\u547d\u4e2d C1~C5" --> ASK["⚠ 停下来问用户（话术 §10.2）→ 确认后执行并留痕"]
  ASK --> WAIT["等待答复（§10.4：未获答复前不得按默认值推进对应内容）"]
  WAIT --> DOD2["确认后执行 → 留痕"]
  CHK -- "R 与 C 冲突" --> CONF["铁律：一律按复杂处理 → 问用户"]

  classDef ask fill:#fff8e1,stroke:#f9a825,color:#6d4c00
  class ASK,WAIT,CONF ask
```

### 2.4 能力三：新建迭代（4.1）与老迭代变更流程（4.2）

```mermaid
flowchart TD
  IN(["需求落点判定结果"]) --> TYPE{"新迭代 or 老迭代？"}

  subgraph NEWG["4.1 新建迭代"]
    N1["分配编号：读 manifest 迭代列表，取下一个 PRD-YYYY-NNN（NNN 三位递增，YYYY 当前年份）"]
    N2["创建目录 requirements/iterations/PRD-YYYY-NNN-需求名/"]
    N3["初始化文件：templates/prd-template.md → prd.md（带模板标识）<br/>templates/decisions-template.md → decisions.md"]
    N4["登记 manifest：编号 / 需求名 / 状态=编写中 / 等级 / 目录"]
    N5["进入编写辅助 §6.1"]
    N1 --> N2 --> N3 --> N4 --> N5
  end

  subgraph OLDG["4.2 老迭代完善（变更流程）"]
    O1["定位迭代目录，读 prd.md 版本号与状态"]
    O2["判断变更类型：对照 defaults 第 8 节变更管理规则表<br/>记录即可 / 确认影响 / 重新评审 / 技术评估 / 专项评估+回归 / 重建版本"]
    O3["执行：改 prd.md；版本号递增规则<br/>非核心调整 V1.x；业务规则变化 V2.0 并重新评审"]
    O4["登记：prd.md 第 14 节变更记录表 + decisions.md 留痕 + manifest 状态"]
    O5["回填检查：新名词/规则/异常 → 走能力二回填全局资产"]
    O6["同步核对（增量变更必做，留痕写「同步 N/N」）：<br/>① 04 范围、05 功能点 ② 06 流程 ③ 08 业务规则 ④ 09 字段与模型<br/>⑤ 10 交互与原型 ⑥ 11 异常 ⑦ 相关非功能项 ⑧ 13 验收标准（每个新功能点 ≥1 条 AC）⑨ 14 变更记录"]
    O7["复核本迭代 decisions.md 全部「本期跳过」：<br/>新功能点带来新交互模式或验收原则 → 撤销跳过并回填"]
    O8["基线变更联动（§8）：V2.0 → 切片清单作废重拆；<br/>V1.x → 受影响切片单独重拆并标注原因"]
    O1 --> O2 --> O3 --> O4 --> O5 --> O6 --> O7 --> O8
  end

  TYPE -- "新迭代" --> N1
  TYPE -- "老迭代" --> O1
```

### 2.5 编写辅助（§6.1）· 质量评分（§6.2）· 研发准入 DoR（§6.3）

```mermaid
flowchart TD
  W["编写辅助 §6.1"] --> W1["按模板标识 required 清单逐模块引导补全<br/>每模块在对话确认；每次写盘 ≤3~4 模块，写完一段落一段"]
  W1 --> W2["模块 09 领域模型：提示采用 DDD（references/domain-driven-design.md）<br/>AI 起草必须标注「草案，需产品确认」"]
  W1 --> W3["模块 11 AI 专项：命中强制升级规则 → 提示必填 AI 专项 8 模块"]
  W1 --> W4["引用规范：全局资产已有内容写「见 glossary.md #术语名」，不复制正文"]

  W1 --> SC["③ 质量评分支持 §6.2"]
  SC --> SC1["AI 按 defaults 第 4 节维度逐项打分 + 扣分理由 → 评分草案"]
  SC1 --> SC2["明确告知：「这是 AI 初评，分数由你确认」；N/A 折算须用户核对"]
  SC2 --> SC3["准入结论对照第 5 节分数线给建议；一票否决检查逐条列出"]
  SC3 --> SC4["⚠ AI 不做准入决策：一律「建议」措辞，结论由人签字"]

  SC4 --> DOR["⑤ 研发准入 DoR 支持 §6.3"]
  DOR --> D1["按 defaults 第 7 节逐项核对 → 核对结果表（完成 / 未完成 / N/A）"]
  D1 --> D2{"全部适用项完成 且 无一票否决？"}
  D2 -- "否" --> BACK["建议：不通过 → 回编写辅助补全"]
  D2 -- "是" --> D3["建议「可准入」→ 产品/研发确认 → prd.md 状态改「已发布（基线）」→ 登记 manifest"]
  D3 --> READY["进入能力五前置：基线已建立"]
```

### 2.6 能力四：结构检查（§7）

```mermaid
flowchart TD
  T(["触发：用户要求「检查结构」，或一次完整流程结束后的自检"]) --> COMP["完整性检查"]
  COMP --> C1["① 对照 defaults 第 10 节核对 8 项全局资产齐全性"]
  C1 --> C2["② 对照 manifest 迭代列表核对各迭代目录、prd.md / decisions.md 齐全"]
  C2 --> C3["③ 文件头模板标识与 required 清单核对必备章节（prd check 自动核对）"]
  C3 --> C4["④ 表格结构：表尾空占位行 / 表格中间空行 / 留痕时间异常<br/>（晚于系统时间、未升序、连续 3 行以上同一时间）一律计异常"]
  C4 --> SAN["卫生检查"]
  SAN --> S1["① 扫描临时文档、过程文档（草稿、对话记录）→ 列建议归档/删除项<br/>⚠ 删除属 C5，必须先问用户"]
  SAN --> S2["② 核对 manifest 状态与目录实际状态一致（如废弃但目录仍在 iterations/）"]
  S1 --> OUT["输出检查结果清单：正常项 / 异常项 / 建议动作"]
  S2 --> OUT
  OUT --> DEC["异常项按 §5 分级决策处理（R1~R4 直接修 / C1~C5 先问）"]
```

### 2.7 能力五：拆解（§8 拆解步骤）· 覆盖率验证（子 agent 并行）· issues 修复循环

```mermaid
flowchart TD
  TRG(["触发条件：⑤研发准入完成，PRD 状态 = 已发布（基线）<br/>基线未建立不得拆切片"]) --> RE["事实源强制：触发判断前重读文件<br/>prd.md 状态与模块 07 功能点清单、manifest 迭代状态<br/>⚠ 禁止凭会话记忆判定"]
  RE --> LV{"等级适配（defaults 第 13 节）"}
  LV -- "L1" --> L1["不拆切片，验收标准本身就是清单"]
  LV -- "L2" --> L2{"功能点 > 5？"}
  L2 -- "否" --> L2A["用例直接写在 PRD 模块 13"]
  L2 -- "是" --> SL
  LV -- "L3" --> SL

  SL["读 references/atomic-slice-spec.md + templates/slice-template.md"] --> SL1["输出切片目录清单：REQ 编号 / 片名 / P0-P1-P2 / 覆盖 AC / 一句话摘要"]
  SL1 --> SL2{"用户确认粒度？（漏拆 / 过拆 / 优先级）<br/>⚠ 确认前不得生成切片文件"}
  SL2 -- "未确认" --> SL1
  SL2 -- "确认（留痕 decisions.md）" --> SL3["逐片生成 requirements/iterations/迭代/specs/REQ-NN_功能名.md<br/>业务规则引用 PRD BR 编号，不复制正文"]
  SL3 --> SL4["核对：全部切片覆盖的 AC 集合 = PRD 模块 13 全部 AC<br/>缺 AC 对应切片 = 拆解遗漏 → 补拆"]
  SL4 --> SL5["UI 类切片：可交原型 agent 按片生成，设计确认挂载边界<br/>PRD 标记原型先行的，原型草稿随 PRD 一同评审"]

  SL5 --> VER{"验证派发"}
  VER --> V1["每个切片派一个独立验证子 agent（只查自己那片）；<br/>超过 defaults 第 13 节并行批次大小则分批，批内并行"]
  V1 --> V2["子 agent 输入：切片路径 / PRD 路径（查 BR-AC 正文）/ 实现产物位置"]
  V2 --> V3["子 agent 输出固定格式：REQ 编号 / 片名 / 优先级 /<br/>逐条 TC Pass-Fail（Fail 附现象）/ 片结论 / 失败原因"]
  V3 --> V4["单写者原则：子 agent 不写 coverage.md<br/>主 agent 收齐 → 统一落盘，覆盖率 = Pass 片数 / 总片数<br/>失败片可重派复核一次，结果并列记录"]
  V4 --> V5["更新 coverage.md：REQ / 片名 / 优先级 / 状态 / 失败原因 / 验证时间"]

  V5 --> FAIL{"存在 Fail 片？"}
  FAIL -- "无" --> GATE["门禁：P0 切片必须 100% 通过；P1/P2 遗留须在 coverage.md 记原因与责任人<br/>AI 只出统计，门禁结论由人确认"]
  FAIL -- "有" --> ISS["⚠ 验证完成后立即执行（固定动作）：<br/>主 agent 把全部 Fail 展开为问题条目写入 issues.md<br/>（templates/issues-template.md，编号 ISS-NN）<br/>九要素不得留空：来源片 / 问题描述 / 等级建议 / 裁决 / 状态 /<br/>开始时间 / 负责人 / 前置依赖 / 验收记录"]
  ISS --> ADJ{"用户逐条裁决：修复 / 跳过 / 转需求变更（走 defaults 第 8 节）<br/>⚠ 裁决前不得派发修复"}
  ADJ --> CLS{"分级派发"}
  CLS -- "小问题（单片可修 / 不动业务规则 / 不改数据结构）" --> FIX["直接派 agent 修复"]
  CLS -- "复杂问题（跨片联动 / 动业务规则 / 改数据结构）" --> PLAN["先把修复方案报用户确认<br/>⚠ 确认前状态保持「待处理」，禁止直接置「解决中/修复中」"]
  PLAN --> FIX
  FIX --> SM["状态机维护：待处理 → 解决中 → 已完成待验收 → 已完成 / 跳过<br/>验收失败重开回待处理（保留失败记录）；状态变更即时更新 issues.md"]
  SM --> ACC["独立验收：每批修复完派验收 agent 逐条核验"]
  ACC --> OK{"通过？"}
  OK -- "通过" --> DONE["置「已完成」"]
  OK -- "失败" --> REOPEN{"同一问题重开 2 次仍失败？"}
  REOPEN -- "否" --> FIX
  REOPEN -- "是" --> ESC["升级用户裁决"]
  ESC --> ADJ
  DONE --> EXIT{"出口条件：所有问题「已完成」或「跳过」（跳过仅用户可标记）"}
  EXIT -- "满足" --> GATE
  EXIT -- "未满足" --> SM
  GATE --> END(["修复循环全程留痕 decisions.md；进入后续开发/验收"])
```

### 2.8 决策分级（§5.1）与留痕（§5.2）· AI 红线（§11）

```mermaid
flowchart LR
  subgraph DEC["决策分级（唯一来源 defaults 第 11 节，禁止临场自创）"]
    RA["可直接执行<br/>R1 资产新增通用内容<br/>R2 模板初始化<br/>R3 结构操作<br/>R4 描述性补全"]
    CB["必须先问用户<br/>C1 业务规则变更<br/>C2 领域模型调整<br/>C3 影响已有迭代基线<br/>C4 分级争议<br/>C5 删除操作"]
  end
  subgraph TRC["留痕 §5.2（迭代 decisions.md；资产改动同时写资产文件尾变更表）"]
    T1["字段：判断事项 / 判断结果（直接执行·需确认·已确认后执行）/ 引用条款 / 时间"]
    T2["时间写入时读系统时钟（date '+%Y-%m-%d %H:%M'）<br/>禁止估写、禁止照抄上一行；定下来就追加，不攒批；补记要写「补记」"]
  end
  subgraph RED["AI 红线 §11（违反任一条即停止并征求用户意见）"]
    R1["1 C1~C5 先问用户，确认后执行并留痕"]
    R2["2 评分/评审/准入只出草案建议，人决策"]
    R3["3 领域模型与业务规则标「草案，需产品确认」"]
    R4["4 每次自主判断必须留痕，不留痕视为未执行"]
    R5["5 删除任何文件（C5）一律先问"]
    R6["6 不修改 defaults.md 配置值（用户改）"]
    R7["7 切片清单未确认不生成；覆盖率只出数据，门禁人确认"]
  end
```

### 2.9 维护者流程：安装 / 更新 / 回滚 / 发版（CLI `bin/cli.js`）

```mermaid
flowchart TD
  subgraph USE["使用者侧（无需 npm 账号，全走 GitHub 公开仓库）"]
    U1["npm i -g https://github.com/komo-rebi/prd-workspace-skill/archive/refs/heads/main.tar.gz<br/>或 npx 同地址 install / npx skills add komo-rebi/prd-workspace-skill / 插件市场 / git clone"]
    U2["prd install [--target pi|claude] [--dir 目录]<br/>备份旧版 → .skill-backups/prd-workspace/时间戳<br/>整目录镜像安装到 ~/.pi/agent/skills/prd-workspace（剔除 CHANGELOG.md，写 .version）"]
    U3["prd update：从 GitHub main 压缩包拉最新版（package.json.repository 推导）<br/>代理失败去掉代理变量直连重试一次 → 备份 → 镜像安装"]
    U4["prd status：对比安装源 vs 目标差异文件<br/>prd rollback：回滚目标到最近一次备份"]
    U5["prd init：在项目生成 requirements/（8 项资产 + manifest.md）<br/>prd check [path]：结构完整性 + 模板标识 + 卫生 + 表格结构"]
    U1 --> U2 --> U3 --> U4
    U2 --> U5
  end
  subgraph DEV["维护者侧（仓库根执行）"]
    D1["唯一编辑点：skills/prd-workspace/<br/>SKILL.md + defaults.md + templates/ + references/ + CHANGELOG.md"]
    D2["prd mirror：镜像 → .agents/skills/prd-workspace（npx skills add 产物）"]
    D3["prd preflight：文件齐全 / frontmatter / 版本一致（package.json·lock·CHANGELOG）<br/>/ 语法 / 无本机个人路径 / .agents 镜像一致 / 场景集 S-01~S-08"]
    D4["v0.5.3 起新增：prd fingerprint + docs/flow 快照断言（见 flow-v0.5.3.md）"]
    D5["git push → 使用者 prd update"]
    D1 --> D2 --> D3 --> D5
    D4 --> D3
  end
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 图节点 | 权威文件 | 条款 / 位置 |
|---|---|---|
| 任务快速判定 + 执行路径 | `SKILL.md` | §0 任务快速判定（表 6 行） |
| 能力零 初始化步骤 1~4 | `SKILL.md` | §1 能力零：初始化（1 检测 → 2 不存在执行初始化 → 3 存在校验 → 4 留痕 R2） |
| 首次询问产品名 | `SKILL.md` | §1 第 2 步「先询问产品名，禁止编造或先生成后补问」 |
| 8 项全局资产文件名 | `defaults.md` | 第 10 节 全局资产清单 |
| 能力一 定位 / 等级判断 | `SKILL.md` | §2 能力一（三行判定表 + 判定规则 + 留痕） |
| L1/L2/L3 分级与 AI 强制升级 | `defaults.md` | 第 2 节 需求分级定义 |
| 能力二 8 项检查 + 三结果 + 铁律 | `SKILL.md` | §3 能力二（检查清单表 8 行 + 三个结果 + 铁律） |
| R1~R4 / C1~C5 分级决策 | `defaults.md` | 第 11 节（11.1 简单决策 / 11.2 复杂决策） |
| 留痕格式 / 时间规则 | `SKILL.md` | §5.2 留痕格式（四字段表 + 时间读系统时钟） |
| 新建迭代 5 步 | `SKILL.md` | §4.1 新建迭代 |
| 老迭代变更 6 步 + 同步核对 9 项 | `SKILL.md` | §4.2 老迭代完善（含「同步 N/N」9 项与本期跳过复核） |
| 变更管理规则表 / 版本号递增 | `defaults.md` | 第 8 节 变更管理 |
| 编写辅助（模块 09 DDD / 模块 11 AI 专项） | `SKILL.md` | §6.1 PRD 编写辅助 |
| 质量评分支持（AI 初评 / 人确认 / 分数线 / 一票否决） | `SKILL.md` | §6.2 质量评分支持；配置见 `defaults.md` 第 4、6 节 |
| 研发准入 DoR 支持 | `SKILL.md` | §6.3 研发准入（DoR）支持；核对项见 `defaults.md` 第 7 节 |
| 能力四 结构检查 完整性 4 项 + 卫生 2 项 | `SKILL.md` | §7 能力四：结构检查 |
| 能力五 触发条件 + 事实源强制 | `SKILL.md` | §8 能力五（触发条件 / 事实源强制） |
| 等级适配 + 并行批次大小 | `defaults.md` | 第 13 节 拆解与验证（等级适配 / 并行批次） |
| 拆解 6 步 | `SKILL.md` | §8 拆解步骤 1~6 |
| 覆盖率验证子 agent 5 步 + 单写者 | `SKILL.md` | §8 验证与覆盖率（子 agent 并行模式）1~6 |
| issues 九要素 + 修复循环 6 步 + 状态机 | `SKILL.md` | §8 问题清单与修复循环 1~6 |
| 基线变更联动（V2.0 重拆 / V1.x 受影切片） | `SKILL.md` | §8 基线变更联动 |
| 话术（启动汇报 / 复杂决策确认 / 完成汇报 / 总原则） | `SKILL.md` | §10 交互话术规范（10.1~10.4） |
| AI 红线 7 条 | `SKILL.md` | §11 AI 红线 |
| manifest 结构 + 迭代状态取值 | `SKILL.md` | §9 manifest.md 结构 |
| install / update / status / rollback / init / check | `bin/cli.js` | cmdInstall / cmdUpdate / cmdStatus / cmdRollback / cmdInit / cmdCheck |
| 更新源推导（GitHub main 压缩包） | `bin/cli.js` | repoSpec()；`package.json` repository |
| defaults.md 配置表（第 1、4、6、7、8、10、11、13 节） | `defaults.md` | 同文件对应节 |
