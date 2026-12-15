# prd-workspace skill · CHANGELOG

> 唯一编辑点：`skills/prd-workspace/`（本目录）
> 安装产物：`~/.pi/agent/skills/prd-workspace/`（pnpm/npx 安装或 `prd install` 生成，勿手改）
> 发版流程：改 `skills/prd-workspace/` → `node bin/cli.js preflight` → 改版本号（package.json + 本文件顶部）→ `npm publish` → 推送 GitHub → 使用者 `prd update`

## v0.5.0（2026-12-15）
- **npm 打包结构对齐可发布形态**：skill 本体收拢到 `skills/prd-workspace/`（唯一编辑点，自包含）；包内 `files` 只带 `bin/`、`skills/prd-workspace/`、`README.md`、`LICENSE`
- **仓库内 .agents 镜像**：`npx skills add komo-rebi/prd-workspace-skill` 生成 `.agents/skills/prd-workspace/`，新增 `prd mirror` 同步命令，`preflight` 校验镜像一致（改完跑 mirror）
- **CLI 新增 install/update/status/rollback/preflight**：`install` 改为「备份旧版 → 整删重建镜像」，安装目录剔除 `CHANGELOG.md` 并写入 `.version`；`update` 从 npm 拉最新版；`rollback` 回滚最近备份；`preflight` 做发版前自检（文件齐全、frontmatter、版本一致、语法、无个人路径）
- **修 defaults.md 第 1 节安装目标路径笔误**：`~/.pi/agent/skills/prd-workspace-my/` → `~/.pi/agent/skills/prd-workspace/`
- **场景集种子路径参数化**：种子里的本机盘符路径改为 `$BENCH_ROOT`（默认 `$HOME/PRD-bench-run`）与 `$PRD_REPO`（规范包仓库根），去掉本机个人路径
- **新增 S-08 老迭代增量变更场景**（同步核对 + 本期跳过复核）；`references/check-list.md` 补结构检查清单；`baselines.md` 记量规变更
