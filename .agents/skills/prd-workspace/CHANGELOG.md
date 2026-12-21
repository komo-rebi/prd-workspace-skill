# prd-workspace skill · CHANGELOG

> 唯一编辑点：`skills/prd-workspace/`（本目录）
> 安装产物：`~/.pi/agent/skills/prd-workspace/`（pnpm/npx 安装或 `prd install` 生成，勿手改）
> 发版流程：改 `skills/prd-workspace/` → `node bin/cli.js mirror` + `preflight` → 改版本号（package.json + package-lock + 本文件顶部）→ 推送 GitHub → 使用者 `prd update`（从 GitHub 拉，不依赖 npm 发布）

## v0.5.16（2026-12-21）——细节清单与页面数据来源（defaults V1.13）
- **功能级细节清单（模块 07）**：每个功能卡主表后跟「细节清单」表（FD-〈F 序号三位〉-〈两位序号〉），细节跟功能走不另立章节。9 维度枚举：数据来源与口径 / 查询与列表行为 / 控件交互 / 计算 / 状态机 / 按钮与操作流 / 文案与提示 / 策略与配置 / 边界与异常；必查维度：数据来源与口径、按钮与操作流（无内容写「不适用：原因」，不得留空）；状态：明确 / 待拍板（同步登记模块 15）；确无细节写「无额外细节」豁免。
- **页面数据来源（模块 10）**：每个页面小节第一行为「页面数据来源」——页面内每个数据区的来源接口 / 查询条件 / 状态域划分（如账号异常处理页：待处理账号从哪来、已处理账号从哪来）；新页面先把数据讲清再讲功能。
- **校验落地（cli，提示词之外再加脚本兜底）**：新增 `checkDetailMatrix`——缺清单表 / 空表 / 维度枚举外计异常；必查维度缺失 / 编号不规范 / 状态非规范计提醒；`--release` 待拍板计异常。页面小节缺「页面数据来源」行计异常。fixtures 全路径验证通过（草稿态 + release 态）。
- 配套：defaults §7 DoR 第 7 项、§13 两行配置（新增维度三处同步：defaults / 模板注释 / cli 常量）；SKILL §6.1 编写顺序条款 + 红线第 14 条；check-list 五-7 / 六。
- 流程本体无变化（编写段 S20–S27 内的产出物细化）。

## v0.5.15（2026-12-21）——装机规范：一个 skill 全机只留一份
- **安装器默认目标改为 canonical**（用户规则：从 git 下载默认装哪就装哪，不要多份相同 skill）：`prd install / update` 默认目标 `pi` → **`agents` = `~/.agents/skills/prd-workspace`**（git 安装默认位置，pi 1.10+ / Claude Code 等原生读取）；`--target pi/claude` 保留给特殊需要，canonical 已存在时安装前警告「会形成第二份物理副本」。help 与 README 同步。本机已清理：`~/.pi/agent/skills/` 下两份副本移入备份，两 skill 锁文件源已从 local 切到 GitHub（`npx skills update -g` 可更新）。
- 流程沿用 v0.5.14（装机规范，不涉需求工程流程）。

## v0.5.14（2026-12-18）——验证期发现②
- **批量操作三段式（defaults V1.12）**：用户要求批量操作不能后台黑盒，必须让用户知道操作了哪些数据、哪些能做、结果如何。
  - `templates/globals/interaction-spec.md` 增「批量操作（三段式）」节：① 选择确认页——回显已选 + 逐项「支持 / 不支持：具体原因」，全部不可操作停在本页，用户确认后才进下一步；② 业务操作页——只对可操作项配置参数（如目标设备、检测项）；③ 结果回显页——逐项对象 + 参数 + 结果，同步显示成功 / 失败，异步显示「已提交」+ 任务入口；禁止静默跳过不可操作项。
  - SKILL §6.1 增批量操作条款（交互实体清单按「弹窗（多步向导）」登记，AC 至少覆盖全不可操作拦截 / 部分不可操作 / 结果回显）；红线第 13 条；DoR 第 7 项加「批量操作按三段式设计」（defaults §7 / check-list 同步）；`templates/prd-template.md` 模块 10 增批量操作说明。
  - cli 未改；ui-prototype 技能侧的多步弹窗规则下轮同步。
  - 流程沿用 v0.5.13（内容变更，无新增步骤）。

## v0.5.13（2026-12-18）——验证期发现①
- **提示性话术清单（defaults V1.11）**：用户走流程验证时发现低保真 / 高保真原型做完后，页面小字（占位、帮助、空态、错误、确认、tooltip）无人处理，散在原型和对话上下文里。
  - SKILL §6.4 增第 5 步：原型产出后提取全部页面小字 → 迭代内 **`copy.md`**（新模板 `templates/copy-template.md`，CP-NNN）→ 逐条交用户三选一：**正式**（用户可见）/ **【需求】**前缀归 PRD（研发说明）/ **删除不留存**；对话只引用编号不贴原文；高保真后增量重跑。
  - DoR 第 7 项加「copy.md 待决策 = 0」（defaults §7 / check-list 同步）；红线第 12 条；§0 路径表增触发词「提示语 / 小字 / 文案清单 / copy」；defaults §1 / §13 增配置行。
  - cli 未改（copy.md 待决策计数检查下轮）。
  - 另：流程终点定界为「发布基线 → 研发可开发」，验证 / 业务验收（G6/G7）划为开发期范围外（已并入 v0.5.12 条目）；L1 精简路径暂不开。

## v0.5.12（2026-12-18）
- **流程前移 + 门禁评分卡（defaults V1.10）**：
  - **过大拆分**（SKILL.md §2）：等级判断后紧接「过大判定」——L3 必拆，L2 命中「功能点 > 8 / 跨系统 ≥ 2 / 交付 > 1 迭代」建议拆；出拆分清单交用户确认归属（C4），结果决定取号与 backlog 登记（§4.1）。
  - **拆片前移**（SKILL.md §8）：触发条件从「DoR 后、基线已建立」改为「编写完成 + prd check 草稿态零异常 + G1 ≥ 80」；拆片在评分前完成，D8 口径加「切片覆盖全部 AC」；DoR 13→14 项（增第 10 项切片已确认，原 10~13 顺延为 11~14）；发布第 5 步下游锚定必核「切片 AC 覆盖 diff = 0」。
  - **验证按片增量**（§8 验证步骤 1）：任一切片有实现产物即派子 agent，不等基线；门禁与 G6 在业务验收前判定。
  - **门禁评分卡**（defaults 新增 §4.1 + `templates/scorecard-template.md`）：G1 编写完成 / G2 PRD 质量 / G3 切片就绪 / G4 DoR 准入 / G5 发布就绪 / G6 覆盖率 / G7 业务验收，100 分制、沿用 §5 分数线、AI 初评人签字、否决项与 §6 并列；每卡留痕 decisions.md + 汇总 `scorecard.md`。
  - 红线新增第 11 条（评分卡不代签、未签字不进下一门、拆分清单未确认不取号）；§0 路径表、check-list §五 同步。
  - cli 未改（切片 AC diff 检查、scorecard 骨架生成下轮）；checkTemplateId 已兼容新模板标识。
  - **范围定界**：流程交付终点 = 发布基线 → 研发可开发（6.5 末）；主干 50 步、门禁 G1~G5 共 22 个评分点；验证 / 业务验收（G6/G7）划为开发期范围外参考（SKILL §0 路径表、§8 标题与范围说明、defaults §4.1、scorecard 模板同步）。
  - 来源：用户看完《需求设计工作流节点图》拍板——先判大小过大就拆、分片验收提前、每个验收阶段都打分。

## v0.5.11（2026-12-17）
- **撤章 + 无 UI 条件化（defaults V1.9，模板 prd v1.3）**：
  - PRD 撤模块 09「业务对象与数据要求」：业务对象/状态机/数据业务约束统一登记 `globals/domain-model.md`（唯一登记处），字段级业务约束可同步迭代 `tech-design.md`；必备模块 14→13，编号不重排（09 缺号留痕）。同步 SKILL.md 编写指引、DoR 第 6 项来源、ddd 参考定位、示例话术。
  - 模块 10 无 UI 豁免：MCP 服务/纯后端/纯接口需求写一行「本需求无 UI 交互实体（模块 10 不适用）」，`prd check` 自动豁免原型覆盖检查；D6 标 N/A 折算；能力六无 UI 不触发；DoR 第 7 项无 UI 标 N/A。同步 check-list.md。
  - `prd check` 兼容模块 10 台账化形态（001 V1.24 / 002 V1.6 先例）：删「清单标已有原型但无对应小节」反向检查（台账只留清单+链接，文件实存检查已覆盖）。
  - 修正 defaults.md 头部版本号（V0.6→V1.9，此前未随变更记录同步）。
  - 来源：用户拍板「prd 只留产品需求说明」（hb-ultra 001~004 已按此口径删章）+ MCP 类需求实战（知识库 PRD-2026-001-pkb-mcp）。

## v0.5.10（2026-12-17）
- **筛选口径事故复盘修订（defaults V1.8，素材：hb-ultra 需求设计空间 _tmp/skill优化素材-筛选口径事故-2026-12-17.md）**：
  - **AC 变更四载体联动**（SKILL.md 4.2 新增第 7 步）：AC 删号/改号/改口径时必做——① specs 切片 ② prototype 低保真画布+图例/角标/版本说明头/页脚等非画布区 ③ 高保真实现与验证脚本 ④ 其他迭代 PRD 交叉引用（按引用点清单）；逐载体 grep 编号与关联关键词，残留清零才算变更完成；旧口径关键词登记废止词表供终扫（实案：AC-152/156 删号后 specs/lofi 图例/hifi 断言全漏联动）
  - **细节形态拍板标记**（6.1 + prd-template 模块 13）：原文未明确的 UI 细节（筛选字段清单/控件类型/文案措辞/默认值）不得直接固化为 AC 正文，标「（建议待拍板）」+ 登记模块 15 待定项表，拍板后回填转正（实案：AI 自主定稿筛选区 3 项+下拉+技术词 placeholder，口径不符四载体全返工）
  - **跨迭代引用点登记**（6.1 引用规范）：引用他迭代条款/版本号首次建立时在 decisions.md 登记「引用点清单」，被引文档改版逐点核对（实案：EX-020 改版后 001 侧 3 处引用漏同步）
  - **红线第 9 条**：未拍板细节不得写入正式 AC/原型/specs；四载体未清零不得宣告变更完成
  - **基线变更联动接入**：受影响切片按四载体同步 + 终扫核对 specs AC 集合与 prd 模块 13 的 diff（SKILL.md §8）
  - defaults §8 变更管理表加「AC 删号/改号/口径变化 → 四载体联动检查」行；§16 规范包升 V1.8
  - ui-prototype 侧同批修订（v2.2.12）：拍板卡闸门（readiness §三 优先于 A + workflow Step 3 闸门 + 任务书禁止⑦ + 单工序 §0.5）+ 用户文案禁技术词（list-ux-rules §10.1 + spec-acceptance 红线）+ 口径变更扫非画布区/废止词表（wireframe §3）+ 动态数据相对断言（acceptance §2 + snippets §6）
- 文档：新增 `docs/flow/flow-v0.5.10.md` + 索引加行 + README / HTML 标注；指纹 → ec42a263c822

## v0.5.9（2026-12-17）
- **发布定稿机制：PRD 正文与设计过程分离，「准备发布」触发版本定格**
  - 背景：用户首次对外发布评审，发现发布版里全是设计期的零散过程（「摘自手稿，待完善」「用户已确认（日期）」「待定（建议值）」散落正文）。根因：规则只定义了过程留痕写 decisions.md，**没有禁止把过程批注写进 prd.md 正文**，且「准备发布」无定义，工作稿原样变发布稿
  - `SKILL.md` §6.1 新增「正文纯净规则」：prd.md 只写当前态需求；讨论过程、确认时间线、来源批注、AI 判断依据一律只写 decisions.md；未定项集中登记模块 15「待定项」表不散落正文
  - `SKILL.md` 新增 §6.5「发布定稿」（触发词「准备发布」/「发布更新」）：版本判断 → `prd check --release` 机械门禁 → 正文净化（删批注/去时间线/删来源行/待定项清零）→ 版本定格 → 下游锚定核对 → 留痕登记 → 汇报（§10.5 话术）；与研发准入的关系：DoR 之后执行
  - `defaults.md` 新增 §8.1 文档版本生命周期：V0.x 草稿 →「准备发布」V1.0 基线 → V1.0.x 过程修订（不换基线）→「发布更新」V1.x 新基线；下游切片/tech-design 记录「基线 PRD 版本」
  - `templates/prd-template.md` v1.2：版本起步 V0.1；模块 15 变更记录加「类型」列（初稿/过程改稿/正式发布/过程修订/正式修订）；新增「待定项」表；使用说明补正文纯净要求
  - `templates/slice-template.md`、`templates/tech-design-template.md` 头部加「基线 PRD 版本」字段
  - `bin/cli.js` 新增 `prd check --release` 发布门禁：过程痕迹（来源批注/未完成标记/确认时间线/版本间叙述/过程措辞/模板示例/未定项）、待定项表未关闭、已发布状态版本格式——草稿态只提醒，`--release` 计异常并输出门禁结论；11 个构造场景测试通过
  - `SKILL.md` §4.1 新建迭代版本起步 V0.1；§4.2 变更流程版本递增改引用 §8.1；§0 任务判定补「准备发布」行；红线新增第 8 条

## v0.5.8（2026-12-17）
- **结构性拆分：PRD 模块 09 瘦身为「业务对象与数据要求」，研发内容移出 PRD 基线**
  - 背景：实战发现 PRD 模块 09（原「数据与领域模型定义」）引导产品写实体/聚合/字段类型，实际产出已出现「结构化主数据存关系型数据库」这类技术决策进 PRD 基线，AI 编码按切片直接实现，约束研发设计空间，违反 README 自身责任边界原则
  - `templates/prd-template.md` 模块 09 重写（模板 v1.0→v1.1）：9.1 业务对象（含关键不变量引用 BR）、9.2 业务状态机、9.3 数据业务约束（必填/取值/校验，删「类型」列）；头部加硬约束「表结构、字段类型、索引、聚合落码、存储选型由研发产出，PRD 不预设」
  - 新增 `templates/tech-design-template.md`：研发数据设计文档（PRD 业务输入引用 / 代码领域模型 / 表结构 / 与全局模型关系 / 变更记录），技术评审后生效，数据结构变更落在本文档、不回写 PRD 基线；`prd check` 模板标识核对兼容
  - `SKILL.md`：§4.1 新建迭代同步初始化 tech-design.md；§4.2 同步核对④改「09 业务对象与数据要求」；§6.1 模块 09 引导重写（只写业务层，AI 草案出现技术描述时提示迁出并留痕）；§5.1/§7/§10.2/红线 3 同步措辞；C2 收窄为业务对象概念层，落码调整归技术评审
  - `defaults.md` 第 1/3/7/8/11.2/12 节同步：迭代文件补 tech-design.md、模块清单改名、DoR 第 6 项改「关键业务对象、数据业务约束及状态变化」、数据结构变更行补落点、C2 收窄；版本史 V1.6
  - `references/domain-driven-design.md` 拆双视角：产品建模步骤（只业务层）+ 新增研发设计步骤；`references/check-list.md`、`references/prd-template.md` 同步；`templates/globals/domain-model.md` 补责任边界（归属聚合填建议值，技术归属以 tech-design.md 为准）
  - `README.md` §4.4 改「业务对象与技术设计分层」、模块表/变更表/目录树同步；`bin/cli.js` preflight 必备文件清单补 tech-design-template.md
  - 存量迭代不迁移：prd check 按文件自身标识核对，老 PRD（v1.0 标识）继续可通过；新迭代按新模板走

## v0.5.7（2026-12-16）
- **实战补漏：交互实体清单表本身也变成必检项**（实战发现：弹窗补齐后 PRD 模块 10 仍没有清单表，旧 `prd check` 不会报）
  - `bin/cli.js` `checkPrototypeCoverage()` 升级：① 模块 10 缺「交互实体清单」表 → 报异常；② 小节标题正则扩展识别 提示层/轻提示/气泡/悬浮卡片；③ 清单行状态「待核对/待定/待补」→ 报异常；④ 清单 ↔ 小节双向核对（小节实体未列入清单 / 清单标已有原型但无小节 / 清单文件不存在）；⑤ 每个实体小节边界改为下一个 ### 标题，避免误扫
  - SKILL.md §6.1 补清单口径：类型枚举、通用 toast 归全局规范不单列、状态三态、存量迭代补表属 R2 直接执行并请用户扫一眼
  - SKILL.md §6.2/§6.3/§6.4 门禁加严（含缺清单/未列入/待核对）；§6.3 DoR 输出固定分三类：适用已完成 / N/A / 需人确认
  - defaults.md 第 11.1 节 R2 扩为「模板初始化与结构补齐」；第 13 节门禁描述同步；版本史 V1.5
  - templates/prd-template.md 清单说明补类型枚举 + 状态三态 + 弹窗示例行

## v0.5.6（2026-12-16）
- **把原型环节嵌进主流程**（补 v0.5.5 只堵实例、未改流程结构的缺口）
  - SKILL.md 新增 §6.4 **能力六：低保真原型（编写期，模块 10 之后）**：输入=交互实体清单，逐条出品（弹窗/弹层/抽屉同等对待），出口门禁=`prd check` 零「原型覆盖」异常 + 用户审核；留痕到 decisions + 模块 15 评审记录
  - SKILL.md §0 任务判定表拆分：「画低保真原型 / 补模块 10 原型」→ 编写期能力六（不再要求先过 DoR）；「拆切片 / 高保真原型 / 按切片生成原型 / 覆盖率」→ 开发期能力五
  - SKILL.md §6.2 评分前置门禁：先跑 `prd check`，有原型覆盖异常不得出评分草案；评分发现缺口回写 decisions 并补画重核
  - SKILL.md §6.3 DoR 前置门禁：`prd check` 零原型覆盖异常才算第 7 项完成
  - defaults.md 第 13 节补「编写期低保真原型」行 + 版本史 V1.4

## v0.5.5（2026-12-16）
- **修原型漏项与评分盲区**（实例：PRD-2026-002 模块 10 有弹窗 P-102/P-103、弹层 P-104，但低保真只画了 3 个页面，AI 初评 84 分未扣）
  - SKILL.md §6.1：模块 10 必须输出「交互实体清单」表（页面/弹窗/弹层/抽屉逐项，不得只列页面）
  - SKILL.md §6.2：评分前做「原型覆盖硬检查」（清单/文件/链接三件事），缺口写「覆盖缺口」并扣 D6（有缺口不满分，核心弹窗 ≤ 6 分）
  - SKILL.md §6.3：DoR 第 7 项核对须含交互实体原型覆盖
  - SKILL.md §7：结构检查新增第 4 项「交互实体 ↔ 原型覆盖」
  - defaults.md 第 4 节 D6 评分口径 + 第 7 节第 7 项；
  - templates/prd-template.md 模块 10 新增「交互实体清单」表模板
  - references/check-list.md DoR 第 7 项 + 结构检查清单
  - bin/cli.js `prd check` 新增原型覆盖检查：模块 10 每个页面/弹窗/弹层小节须有 prototype/ 链接（或标「无原型」），引用文件不存在也报
  - scenarios/S-04 新增 Q-06 原型覆盖核对（量规变动记 baselines 待跑）

## v0.5.4（2026-12-15）
- **SKILL.md §10.4 新增「渐进式披露」话术原则**：先给结论/目录/摘要，细节按需展开（折叠块或等用户点开/追问），禁止把全部规则、全部字段、全部文件内容一次平铺；用户关注某环节时再展开那一层
- **流程图页面改为渐进式披露**：`docs/flow/flow-current.html` 默认只展示「一页速览（目录）+ 11 个可点击标题」，其余折叠；README 流程图节主干总图与发版规则收入 `<details>`
- `docs/flow/flow-v0.5.4.md` 快照本身采用要点在前、细节折叠排版（历史快照 v0.5.2 / v0.5.3 不改，留存保持不可变）

## v0.5.3（2026-12-15）
- **建立工作流程图版本留存（`docs/flow/`）**：自 v0.5.2 起每版一份 `flow-v<版本>.md` 快照（基线 v0.5.2：主干总图 + 能力零/二/三/四/五细节图 + 决策留痕红线 + 安装更新维护流程 + 细节表），流程没变就写一行沿用；索引 `docs/flow/README.md`（最新在上），HTML 全展开版 `docs/flow/flow-current.html`
- **README 新增「工作流程图」节**：Mermaid 主干总图 + 「当前流程图快照：v<版本>」标注 + 索引/HTML 入口 + 发版规则
- **preflight 增加流程图留存断言 + skill 文本指纹锁**：索引↔CHANGELOG↔package.json↔README↔HTML 版本一致；基线段起每版必有索引行与快照文件；最新快照元信息里的「skill 文本指纹」必须等于磁盘指纹（改了 skill 不升版/不写快照直接失败）；新增 `prd fingerprint` 子命令
- 发版流程：改 skill → `prd mirror` → `prd fingerprint` → 新建 `docs/flow/flow-v<新版本>.md`（填指纹）→ 索引顶部加行 → 升版本（package.json + package-lock + CHANGELOG）→ README/HTML 标注同步 → `prd preflight`

## v0.5.2（2026-12-15）
- **更新源改为 GitHub 仓库 main 分支压缩包**（`https://github.com/<owner>/<repo>/archive/refs/heads/main.tar.gz`）：不依赖本机 git/ssh，带代理环境也能拉；`github:owner/repo` 简写在本机曾退回 ssh 导致 Permission denied
- README 快速开始以「`npm i -g <tarball 地址>` 全局装 prd CLI → `prd install` / `prd update`」为首选通道（无需 npm 账号）

## v0.5.1（2026-12-15）
- **更新源改为 GitHub 仓库**：`prd update` 默认从 `package.json.repository` 推导 `github:komo-rebi/prd-workspace-skill`，不再依赖 npm 发布（`--spec` 仍可换源）；代理环境拉取失败时自动去掉代理变量直连重试一次；临时包目录查找放宽为任意含 `skills/prd-workspace/` 的包
- **package.json 补 repository / homepage / bugs**（供 update 推导与 GitHub 链接）
- 安装通道文档改以 GitHub 为主：`npx github:komo-rebi/prd-workspace-skill install`、`npx skills add komo-rebi/prd-workspace-skill`、Claude 插件市场、git clone

## v0.5.0（2026-12-15）
- **npm 打包结构对齐可发布形态**：skill 本体收拢到 `skills/prd-workspace/`（唯一编辑点，自包含）；包内 `files` 只带 `bin/`、`skills/prd-workspace/`、`README.md`、`LICENSE`
- **仓库内 .agents 镜像**：`npx skills add komo-rebi/prd-workspace-skill` 生成 `.agents/skills/prd-workspace/`，新增 `prd mirror` 同步命令，`preflight` 校验镜像一致（改完跑 mirror）
- **CLI 新增 install/update/status/rollback/preflight**：`install` 改为「备份旧版 → 整删重建镜像」，安装目录剔除 `CHANGELOG.md` 并写入 `.version`；`update` 从 npm 拉最新版；`rollback` 回滚最近备份；`preflight` 做发版前自检（文件齐全、frontmatter、版本一致、语法、无个人路径）
- **修 defaults.md 第 1 节安装目标路径笔误**：`~/.pi/agent/skills/prd-workspace-my/` → `~/.pi/agent/skills/prd-workspace/`
- **场景集种子路径参数化**：种子里的本机盘符路径改为 `$BENCH_ROOT`（默认 `$HOME/PRD-bench-run`）与 `$PRD_REPO`（规范包仓库根），去掉本机个人路径
- **新增 S-08 老迭代增量变更场景**（同步核对 + 本期跳过复核）；`references/check-list.md` 补结构检查清单；`baselines.md` 记量规变更

## v0.5.1（2026-12-17）
- **V0.10 修订（来源：V0.3 跑分，scenarios/runs/V0.3/）**
  - R1 skill 第 8 节 issue 闭环新增第 7 条「跳过项门禁口径确认」：跳过涉及 P0 切片 TC 覆盖必须显式提示门禁不可达成并交用户裁决，禁止把终态口径更新说成流程自动行为（修复 V0.2 发现丢失，S-07-Q-05）
  - R2 skill 第 8 节前置判断后新增「功能点显性化（计数环节必做）」：占位/无 AC 功能点计数时逐个显性列出，禁止在计数或阈值分流环节静默消化（#14 前移，V0.2/V0.3 双复现）
  - R3 AI 红线新增第 10 条「模板标识绑定文件类型（新建也必须带）」+ atomic-slice-spec 第四节补切片文件头标识要求（修复 S-06-A-03 / S-07-A-01 两处断言 Fail）
  - R4 skill 4.2 同步核对的「本期跳过复核」从长句尾独立成第 7 条 + 复核结论强制留痕（含「无交叉」）——条文原已存在但埋在长句尾且无留痕要求，S-08 两轮执行滑落
- 修正 runs/V0.3/REVISIONS-V0.3.md R4 定性：条文已存在，属执行失败而非缺失
