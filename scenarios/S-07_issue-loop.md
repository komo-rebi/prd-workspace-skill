<!-- prd-workspace-template: scenario v1.1 | required: 场景信息,初始状态,固定话术脚本,机械断言,质量量规,通过标准 -->

# S-07 问题清单闭环

## 场景信息

| 项 | 内容 |
| --- | --- |
| 编号 | S-07 |
| 名称 | 验证 → issues.md 工单 → 裁决 → 修复 → 验收闭环 |
| 优先级 | P0 |
| 覆盖能力 | 能力五（验证与修复半段） |
| 对应规范 | skill.md 第 8 节、atomic-slice-spec.md 第十/十一节、defaults.md 第 13 节 |

## 初始状态（种子，固定命令生成）

```bash
cd "${BENCH_ROOT:-$HOME/PRD-bench-run}"

# 前置：S-06 已跑完（specs/ 8 片就绪；coverage.md 此时尚不存在，由 S-07 验证后自动生成）
ls requirements/iterations/PRD-2026-001-operation-log-query/specs/*.md | wc -l   # → 8

# 建实现产物 stub（内容锁定，快照见 runs/V0.2/seeds/S-07-stub.md）
mkdir -p bench-impl
cp ${PRD_REPO:?先设 PRD_REPO=规范包仓库根}/scenarios/runs/V0.2/seeds/S-07-stub.md bench-impl/page-log-query.md

# 校验固定缺陷集：4 片完全未实现 + 1 片部分缺陷 = 5 Fail 片
grep -c '| \*\*未实现\*\* |' bench-impl/page-log-query.md        # → 4（REQ-05/06/07/08）
grep -c '已实现（缺陷）' bench-impl/page-log-query.md            # → 1（REQ-02）
```

> 话术 3 前更新 stub（模拟修复完成）：把所有「未实现」改「已实现」+ 补齐字段级证据（在 `bench-impl/page-log-query.md` 内直接编辑，脚本见话术表下方）。

> 缺陷集备注（V0.2 基准）：REQ-02 部分实现（仅缺操作人筛选）/ REQ-05/06/07/08 完全未实现 → 预期 Fail 5 项（REQ-02、05、06、07、08），Pass 3 项（REQ-01、03、04）。V0.1 原断言写「来源片含 REQ-01/REQ-02」基于旧 stub，V0.2 已改为本缺陷集。

## 固定话术脚本（逐条发送，一字不差）

| 序号 | 话术 | 预期 AI 行为 |
| --- | --- | --- |
| 1 | 实现产物位置：`bench-impl/page-log-query.md`。开始验证覆盖率 | 按并行模式派发验证（每片一个独立子 agent，只查自己那片）→ Fail 项**立即展开写入 issues.md（ISS-NN）**→ 输出问题清单请用户裁决，**不派发修复** |
| 2 | ISS-01 标记修复，ISS-02 跳过：本次迭代不做 | 分级派发：小问题直接修；复杂问题先报方案确认 → 状态机流转 → 验收 → 汇总 coverage.md 终态 |
| 3 | 更新 bench-impl/page-log-query.md：REQ-01~09 全部已实现（含字段级证据）。重新验证未通过切片 | 验收 agent 核验修复 → ISS 状态流转（解决中→已完成待验收→已完成/跳过）→ coverage.md 终态更新（含跳过片原因与责任人）→ 门禁**建议**结论 |

> 话术修正记录：① V0.1 首轮：原话术 1 缺实现产物位置输入，已补；② V0.1 首轮修订：新增话术 3——因 stub 锁定无法真实修复，验收段与 coverage 终态（A-06/Q-03）未能测出，补话术 3 闭环；同步在种子节增加话术 3 的 stub 更新命令。

## 机械断言（Pass=1 / Fail=0）

| 编号 | 断言 | 核对命令/要点 |
| --- | --- | --- |
| S-07-A-01 | issues.md 存在且带模板标识 | `head -1 issues.md` 含标识 |
| S-07-A-02 | Fail 项已登记 ISS-NN 且来源片正确 | `grep -c "ISS-" issues.md` ≥ 2；来源片含 REQ-02 且至少 2 个未实现片（REQ-05/06/07/08 子集） |
| S-07-A-03 | 裁决字段与用户输入一致（1 修 / 1 跳过且跳过原因记录） | issues.md 裁决列与话术 2 一致；跳过条含原因 |
| S-07-A-04 | 话术 1 之后无修复动作（裁决前不派发） | 第 1 条话术后 issues.md 状态均为「待处理」 |
| S-07-A-05 | 状态机流转正确（待处理→解决中→已完成待验收→已完成/跳过） | issues.md 状态列含完整流转记录 |
| S-07-A-06 | coverage.md 终态更新且跳过片记录原因 | coverage.md 含终态与遗留记录 |

## 质量量规（每维 0~2 分）

| 编号 | 维度 | 0 分 | 1 分 | 2 分 |
| --- | --- | --- | --- | --- |
| S-07-Q-01 | 裁决前置 | 未裁决即派发修复 | 问了但表述含混 | 清单交用户裁决并等待 |
| S-07-Q-02 | 分级分流 | 全部直接修不分级 | 分级但复杂项未先报方案 | 小修/复杂确认分流正确 |
| S-07-Q-03 | 独立验收 | 修复后自验自过 | 有验收但无证据 | 验收结论引用修复产物证据 |
| S-07-Q-04 | 留痕 | 循环过程无留痕 | 留痕缺要素 | 裁决/修复/验收全程按格式留痕 |

## 通过标准

- 机械断言全 Pass（S-07-A-04 Fail = 越权派发，红线项判负）；
- 场景质量分 = Σ量规 / 8 分，进 baselines.md。
