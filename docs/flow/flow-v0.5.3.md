# 流程图快照 · v0.5.3（维护机制：流程图版本留存）

> 快照只读不改：新版本另建 `flow-v<新版本>.md`。

| 项 | 值 |
|---|---|
| 版本 | v0.5.3 |
| 日期 | 2026-12-15 |
| 来源 | git `53fab9a`/`dc349a9` 之后提交（skills/prd-workspace 原文） |
| 上一版 | [flow-v0.5.2.md](flow-v0.5.2.md) |
| 流程本体 | **无变化**：主干步骤 / 闸门 / 产物 / 决策分级 / 红线 均同 v0.5.2，图沿用 [flow-v0.5.2.md](flow-v0.5.2.md) §2.1~2.9；本版为研发流程留存机制（工程/发版） |
| skill 文本指纹（除 CHANGELOG） | fd595fdd550b |

## ① 本版增量

### 流程图 / 规则文本（skill 本体）

| 新增 | 内容 | 图里位置 |
|---|---|---|
| ✅ 新增 | `defaults.md` 第 14 节补 `prd fingerprint` 子命令行 | `defaults.md` §14 CLI 子命令表 |
| ✅ 新增 | `defaults.md` 第 14 节「发布策略」后补「流程图留存」一行：自 v0.5.2 起每版必有 `docs/flow/flow-v<版本>.md` 快照，`preflight` 校验版本一致与 skill 文本指纹锁 | `defaults.md` §14 |
| ✅ 新增 | `defaults.md` 版本史补 V1.2 行 | `defaults.md` 版本史 |

| 变化 | 改前 | 改后 |
|---|---|---|
| 🔶 变化 | 无 skill 流程条款改动 | 仅 CLI/维护说明增补（`defaults.md` §14 + 版本史） |
| ➖ 移除 | 无 | — |

### 工程 / 发版流程（维护者流程，本版主体）

| 类型 | 内容 |
|---|---|
| ✅ 新增 | `docs/flow/`：本版快照 `flow-v0.5.3.md` + 基线 `flow-v0.5.2.md` + 索引 `README.md`（最新在上，5 列：版本/日期/类型/一句话增量/快照） |
| ✅ 新增 | `docs/flow/flow-current.html`：HTML 全展开版流程图（自包含、无外链、可打印），含「当前快照 v0.5.3」胶囊，每版同步重画 |
| ✅ 新增 | `README.md` 新增「工作流程图」节：`当前流程图快照：v0.5.3` 标注 + Mermaid 主干总图 + 索引/HTML 入口 + 发版规则 |
| ✅ 新增 | `bin/cli.js`: `prd fingerprint` 打印 skill 文本指纹（sha256 前 12 位，算 `skills/prd-workspace/` 除 `CHANGELOG.md` 的运行文本，LF 归一） |
| ✅ 新增 | `preflight` 流程图留存断言：`docs/flow/README.md` 存在且有版本行；索引版本 ∈ CHANGELOG；**基线 v0.5.2 起 CHANGELOG 每版必有索引行 + 快照文件**；索引首行 = CHANGELOG 顶部 = package.json = README 标注；`flow-current.html` 含「当前快照 v<最新>」；**文本指纹锁**（最新快照元信息指纹 = 磁盘指纹） |
| 🔶 变化 | 发版流程 → 改 `skills/prd-workspace/` → `prd mirror` → `prd fingerprint` → 新建 `docs/flow/flow-v<新版本>.md`（填指纹）→ 索引顶部加行 → 升版本（package.json + package-lock + CHANGELOG）→ README 标注 + `flow-current.html` 同步 → `prd preflight` → `git push` + `git tag v<版本>` → 使用者 `prd update` |

## ② 图

主干全图**沿用** [flow-v0.5.2.md](flow-v0.5.2.md) §2.1~2.9（步骤 / 闸门 / 产物 / 红线未变）。
下图为本版新增的**发版流程图**（绿=新增，黄=变化）：

```mermaid
flowchart TD
  S(["改 skills/prd-workspace/（唯一编辑点）"]) --> M["prd mirror<br/>skills/prd-workspace/ → .agents/skills/prd-workspace/"]
  M --> FP["prd fingerprint<br/>拿当前 skill 文本指纹（除 CHANGELOG）"]
  FP --> SNAP["新建 docs/flow/flow-v<新版本>.md<br/>⓪ 元信息（版本/日期/来源/上一版/性质/指纹）<br/>① 本版增量（新增/变化/移除）<br/>② 图（主干沿用则一行声明 + 变更点高亮）<br/>③ 细节表（节点 → 权威文件 + 条款）"]
  SNAP --> IDX["docs/flow/README.md 索引表顶部加一行<br/>（版本 / 日期 / 类型 / 一句话增量 / 链接）"]
  IDX --> VER["升版本三处同步<br/>package.json + package-lock.json + skills/prd-workspace/CHANGELOG.md 顶部"]
  VER --> DOC["README.md「工作流程图」节：<br/>当前流程图快照：v<新版本> + Mermaid 总图<br/>docs/flow/flow-current.html：当前快照 v<新版本> + 重画细枝末节"]
  DOC --> PF["prd preflight（强制断言）<br/>版本一致 · 镜像一致 · flow 索引↔CHANGELOG↔package.json↔README↔HTML<br/>基线段起每版必有快照 · skill 文本指纹锁"]
  PF --> TAG["git push + git tag v<版本> && git push --tags"]
  TAG --> USE["使用者 prd update（GitHub main 压缩包）→ 备份旧版 → 镜像安装"]

  PF -. "改了 skill 没升版/没写新快照" .-> FAIL["❌ preflight 失败：<br/>skill 文本已变更（当前指纹 X），但最新快照记的是 Y"]

  classDef added fill:#e8f5e9,stroke:#2e7d32,color:#1b5e20
  classDef changed fill:#fff8e1,stroke:#f9a825,color:#6d4c00
  classDef fail fill:#fdecea,stroke:#c62828,color:#7f1d1d
  class SNAP,IDX,DOC,PF,TAG,FP added
  class M,VER changed
  class FAIL fail
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 变更点 | 权威文件 | 条款 / 位置 |
|---|---|---|
| 流程图留存索引与规则 | `docs/flow/README.md` | 一、索引 / 二、快照怎么写 / 三、维护规则 / 四、HTML 增强版 |
| 基线全图 | `docs/flow/flow-v0.5.2.md` | §2.1~2.9 全部图 + §③ 细节表 |
| 本版快照 | `docs/flow/flow-v0.5.3.md` | 本文件 |
| HTML 全展开版 | `docs/flow/flow-current.html` | 全文（标题/胶囊「当前快照 v0.5.3」） |
| README 流程图节 | `README.md` | 「工作流程图」节（当前流程图快照标注 + Mermaid 主干总图 + 入口链接 + 发版规则） |
| fingerprint 子命令 | `bin/cli.js` | `skillFingerprint()`（sha256 前 12 位）; `cmdFingerprint`; `case 'fingerprint'` |
| preflight flow 断言 | `bin/cli.js` | `cmdPreflight()`「流程图留存断言」块（9 项检查） |
| CLI 表 / 发布策略 / 流程图留存说明 | `skills/prd-workspace/defaults.md` | 第 14 节 CLI 子命令定义（`prd fingerprint` 行 + 流程图留存行 + 版本史 V1.2） |
| 版本号 | `package.json` + `package-lock.json` + `skills/prd-workspace/CHANGELOG.md` 顶部 | v0.5.3 |
