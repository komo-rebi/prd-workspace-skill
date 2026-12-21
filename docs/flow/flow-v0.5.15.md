# 流程图快照 · v0.5.15（装机规范：一个 skill 全机只留一份）

| 项 | 值 |
|---|---|
| 版本 | v0.5.15 |
| 日期 | 2026-12-21 |
| 来源 | 用户规则：一个 skill 电脑里只留一份物理副本；位置以 `npx skills add <git 仓库>` 的默认安装位置为准（`~/.agents/skills/`，pi 1.10+ / Claude Code 等原生读取） |
| 上一版 | [flow-v0.5.14.md](flow-v0.5.14.md) |
| skill 文本指纹（除 CHANGELOG） | d250aeb57877 |
| 流程本体 | **无变化** —— 需求工程流程沿用 v0.5.14 |

## ① 本版增量（全部在装机层，不在流程层）

| 类型 | 内容 | 落在哪 |
|---|---|---|
| 🔶 变化 | `prd install / update` 默认目标 `pi` → **`agents` = `~/.agents/skills/prd-workspace`**；`--target pi/claude` 保留，canonical 已存在时安装前警告「会形成第二份物理副本」 | `bin/cli.js`（TARGETS / resolveTarget / mirrorInstall / help） |
| 🔶 变化 | README 安装示例与命令表同步（canonical 措辞 + 警告说明） | `README.md` |
| ⚪ 本机操作（不改代码） | `~/.pi/agent/skills/` 下 prd-workspace、ui-prototype 两份副本移入 `.skill-backups/pi-copy-*`；两 skill 的 npx skills 锁文件源 local → GitHub（此后 `npx skills update -g` 一条命令更新） | 本机 |
| ⚪ 同日 | ui-prototype 仓库同规则发 v2.2.15 | 另仓库 |

## ② 图

```mermaid
flowchart LR
  DEV["开发（skills/ 唯一编辑点）"] --> MIR["prd mirror<br/>仓库内 .agents 镜像"]
  MIR --> CHK["prd check<br/>含镜像一致性 + 指纹锁"]
  CHK --> PUSH["push GitHub"]
  PUSH --> INS["装机：prd install（默认 canonical<br/>~/.agents/skills/prd-workspace）<br/>或 npx skills add / update -g"]
  INS -.->|旧目标 pi/claude 且 canonical 已存在| WARN["⚠ 警告：第二份物理副本"]
  classDef new fill:#fff3e0,stroke:#ef6c00,color:#e65100
  class INS,WARN new
```

## ③ 细节表（图节点 → 权威文件 + 条款）

| 节点 | 权威文件 | 位置 |
|---|---|---|
| 安装目标映射与默认值、警告 | `bin/cli.js` | TARGETS / resolveTarget / mirrorInstall |
| canonical 位置规则 | `README.md` | 开发者本地同步段 |
| 用户规则原文 | `D:\知识库\项目地图.md` | 五、你拍过的板（2026-12-21） |
