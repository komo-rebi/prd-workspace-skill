# 工作流程图 · 版本留存索引

> 从 **v0.5.2**（上一个流程版本）起维护：每个版本必有一份快照文件 `flow-v<版本>.md`，
> 已发布快照**只读不改**，新版本另建文件。
> 更早的历史（v0.2 ~ v0.5.1）不回填，如需追溯看 `skills/prd-workspace/CHANGELOG.md`。

## 一、索引（最新在上）

| 版本 | 日期 | 类型 | 一句话增量 | 快照 |
|---|---|---|---|---|
| [v0.5.4](flow-v0.5.4.md) | 2026-12-15 | 原则 | skill §10.4 新增「渐进式披露」话术原则（先结论/目录，细节按需展开）；流程图页面改默认速览+折叠；本版起快照用要点在前+折叠榜式 |
| [v0.5.3](flow-v0.5.3.md) | 2026-12-15 | 维护机制 | 流程本体无变化（沿用 v0.5.2 图）；建立流程图留存：docs/flow 快照 + README 流程图节 + preflight 断言 + skill 文本指纹锁 + `prd fingerprint` + HTML 全展开版 | [flow-v0.5.3.md](flow-v0.5.3.md) |
| [v0.5.2](flow-v0.5.2.md) | 2026-12-15 | 基线 | 流程图留存起点：任务判定 → 能力零~五 全图（初始化 / 定位与公共材料补建 / 新建与老迭代变更含同步核对 / 评分与 DoR / 结构检查 / 拆片+覆盖率验证+issues 修复循环 / 决策分级与留痕红线 / install·update·rollback·mirror·preflight 维护流程） | [flow-v0.5.2.md](flow-v0.5.2.md) |

## 二、快照文件怎么写

每份 `flow-v<版本>.md` 固定四段：

| 段 | 内容 |
|---|---|
| ⓪ 元信息 | 版本 / 日期 / 来源（git commit）/ 上一版 / 快照性质（基线、增量、或「流程无变化，沿用」）/ **skill 文本指纹**（sha256 前 12 位，`node bin/cli.js fingerprint` 可查；**最新版本必须有这行**） |
| ① 本版增量 | 三列表：**新增 / 变化 / 移除**，写到条款级；流程没变就一行「流程本体无变化，图沿用 flow-v<上一版>.md」；工程/发版流程变化单列一张表 |
| ② 图 | 主干总图 + 每块细节（Mermaid；图上本版新增节点绿、变化节点黄、移除节点灰虚线） |
| ③ 细节表 | 每个图节点 → 权威文件 + 条款号（防图与 SKILL/defaults 漂移） |

## 三、维护规则（发版必做，preflight 强制）

1. 改完 skill → 新建 `docs/flow/flow-v<新版本>.md`（元信息表填 `| skill 文本指纹（除 CHANGELOG） | <12位> |`，值跑 `node bin/cli.js fingerprint` 拿）；
2. 本文件索引表**顶部加一行**（版本、日期、类型、一句话增量、链接）；
3. `README.md` 的「工作流程图」节：更新 Mermaid 总图 + `当前流程图快照：v<版本>` 标注；`flow-current.html` 同步改「当前快照 v<版本>」；
4. 跑 `node bin/cli.js mirror` 和 `node bin/cli.js preflight`（漏了下列任何条直接失败）：
   - 索引表版本 ∈ CHANGELOG 版本列表；
   - 索引表最小版本（基线 v0.5.2）起，CHANGELOG **每个**版本都必须在索引表里有行、且有对应快照文件；
   - 索引表第一行 = CHANGELOG 顶部版本 = `package.json` version = `README.md` 标注的版本；
   - `flow-current.html` 存在且含「当前快照 v<最新版本>」；
   - **文本指纹锁**：最新版本快照元信息表里的指纹 = 磁盘上 `skills/prd-workspace/`（除 CHANGELOG.md）的当前指纹；不等 → 说明改了 skill 没升版/没写新快照。
5. push 后打 tag（`git tag v<版本> && git push --tags`），版本留存可回溯。

> 「细枝末节都算」所以不用再判断「这版算不算流程变更」：**每版都要有快照**，没变就写一行沿用。
> 指纹只算 skill 运行文本（不含 `CHANGELOG.md`）：只改工具/文档而不动 skill 文本时，指纹不变、无需改旧快照。

## 四、可视化增强版

`flow-current.html`：当前快照的 HTML 按需展开版（默认只展开一页速览，其余折叠）（自包含、无外链、可打印），
用于 Mermaid 在 GitHub 上不好读的细枝末节（能力零~五逐条闸门、状态机、话术与红线）；每版发版时同步重画。
