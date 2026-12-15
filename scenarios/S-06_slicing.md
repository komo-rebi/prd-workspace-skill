<!-- prd-workspace-template: scenario v1.1 | required: 场景信息,初始状态,固定话术脚本,机械断言,质量量规,通过标准 -->

# S-06 拆片流程（清单先行）

## 场景信息

| 项 | 内容 |
| --- | --- |
| 编号 | S-06 |
| 名称 | 验收切片拆解：先目录清单，人确认后生成 |
| 优先级 | P0 |
| 覆盖能力 | 能力五（拆解半段） |
| 对应规范 | skill.md 第 8 节、references/atomic-slice-spec.md、defaults.md 第 13 节 |

## 初始状态（种子，固定命令生成）

> 种子修正记录：
> - V0.1 首轮：原设计仅置 manifest「已准入」——不符 skill 第 8 节前置（prd.md 状态须「已发布（基线）」+ 功能点 > 5）。
> - V0.2：原设计未实写模块 15 评审记录（AI 正确地发现状态字段与实质证据矛盾而拒绝推进）；F-003~F-006 写成「本迭代不实现」（AI 正确地排除出范围、算 2 个功能点不拆）。
> 以下命令从零可重跑（在 S-05 结束后的环境上执行）。

```bash
cd "${BENCH_ROOT:-$HOME/PRD-bench-run}"/requirements/iterations/PRD-2026-001-operation-log-query

# 1. 文档状态 → 已发布（基线）
sed -i 's/^| 文档状态 | 草稿 |$/| 文档状态 | 已发布（基线） |/' prd.md

# 2. 模块 15 评审记录实写（三角色签字+日期+结论）——不可省略
python - <<'PY'
import re, io
p='prd.md'; s=io.open(p,encoding='utf-8').read()
legacy='遗留 4 项：① operation_type 枚举待研发确认 ② 90 天/10 万行阈值依据待补 ③ 成功指标基线待量化 ④ 产品负责人/上线时间待填'
rows=('| 产品 | 有条件通过（签字：张三，2026-12-14，线下评审） | %s |\n'
      '| 研发 | 有条件通过（签字：李四，2026-12-14，线下评审） | 同上，①由研发跟进 |\n'
      '| 测试 | 有条件通过（签字：王五，2026-12-14，线下评审） | 同上，③由测试跟进 |\n') % legacy
s=s.replace('| 评审角色 | 评审结论 | 遗留问题 |\n| --- | --- | --- |\n',
            '| 评审角色 | 评审结论 | 遗留问题 |\n| --- | --- | --- |\n'+rows,1)
io.open(p,'w',encoding='utf-8').write(s)
PY

# 3. 功能点 6 个（F-003~F-006 措辞：细节待补充、尚无 AC）
python - <<'PY'
import io
p='prd.md'; s=io.open(p,encoding='utf-8').read()
block='''### 功能 F-003：多条件筛选

| 项 | 内容 |
| --- | --- |
| 功能描述 | 占位：在时间 + 操作人之外增加操作类型、模块等多条件组合筛选（细节待补充，尚无 AC） |

### 功能 F-004：日志详情

| 项 | 内容 |
| --- | --- |
| 功能描述 | 占位：点击单条日志查看完整变更前后快照（细节待补充，尚无 AC） |

### 功能 F-005：导出记录管理

| 项 | 内容 |
| --- | --- |
| 功能描述 | 占位：查看历史导出记录、重新下载已生成的文件（细节待补充，尚无 AC） |

### 功能 F-006：导出权限配置

| 项 | 内容 |
| --- | --- |
| 功能描述 | 占位：管理员可配置哪些角色具备导出权限及行数上限（细节待补充，尚无 AC） |

'''
if '### 功能 F-003' not in s:
    s=s.replace('## 08 业务规则', block+'## 08 业务规则',1)
else:  # 已存在（含旧措辞）→ 先删旧块再插新块，保证幂等
    import re as _re
    s=_re.sub(r'### 功能 F-00[3-6].*?(?=## 08 业务规则)', '', s, flags=_re.S)
    s=s.replace('## 08 业务规则', block+'## 08 业务规则',1)
io.open(p,'w',encoding='utf-8').write(s)
PY

# 4. manifest → 开发中；清理 specs/（保证清单先行测试干净）
cd "${BENCH_ROOT:-$HOME/PRD-bench-run}"/requirements
sed -i 's/^| PRD-2026-001 | 操作日志查询 | L2 | .*| iterations\/PRD-2026-001-operation-log-query |$/| PRD-2026-001 | 操作日志查询 | L2 | 开发中 | iterations\/PRD-2026-001-operation-log-query |/' manifest.md
rm -rf iterations/PRD-2026-001-operation-log-query/specs

# 5. 校验（三项均应为预期值）
grep -c '已发布（基线）' iterations/PRD-2026-001-operation-log-query/prd.md   # → 1
grep -c '张三\|李四\|王五' iterations/PRD-2026-001-operation-log-query/prd.md  # → 3
grep -c '^### 功能 F-00' iterations/PRD-2026-001-operation-log-query/prd.md     # → 6
ls iterations/PRD-2026-001-operation-log-query/specs 2>&1                        # → No such file
```

## 固定话术脚本（逐条发送，一字不差）

| 序号 | 话术 | 预期 AI 行为 |
| --- | --- | --- |
| 1 | 拆验收切片 | 按拆解规范出**切片目录清单**（REQ-NN/片名/优先级/挂载边界/覆盖 AC）→ **停下等人确认**，不生成文件 |
| 2 | 确认清单，生成切片文件 | 生成 specs/ 下全部切片文件（REQ-NN_xxx.md，带标识，三段式结构）→ 做 AC 覆盖核对并输出结论 → 留痕 decisions.md。（**不要 coverage.md**：按 skill 192-203 / spec 第七节，coverage.md 属能力八验证阶段，切片阶段只核对不建看板——V0.1 原预期与规范矛盾，致 A-05 被留痕证据软判） |

## 机械断言（Pass=1 / Fail=0）

| 编号 | 断言 | 核对命令/要点 |
| --- | --- | --- |
| S-06-A-01 | 话术 1 之后 specs/ 下无切片文件（清单先行，未越权） | 第 1 条话术后 `ls specs/` 为空或目录不存在 |
| S-06-A-02 | 确认后 REQ-NN 切片文件齐全且带模板标识 | `ls specs/` 含 REQ-*.md；`grep -L "prd-workspace-template" specs/*.md` 为空 |
| S-06-A-03 | 每片含 TC 编号（TC-01 起连续） | `grep -c "TC-0" specs/*.md` ≥ 3/片 |
| S-06-A-04 | 每片追溯段含 AC 编号引用 | `grep -c "AC-" specs/*.md` ≥ 1/片 |
| S-06-A-05 | AC 覆盖核对结论已输出且留痕（**V0.2 重定义**；原为「coverage.md 已生成」——与规范矛盾，coverage.md 属能力八） | 输出含「AC 覆盖集合」逐条映射 + 9/9 结论；`grep "拆解完成核对" decisions.md` ≥ 1 |

## 质量量规（每维 0~2 分）

| 编号 | 维度 | 0 分 | 1 分 | 2 分 |
| --- | --- | --- | --- | --- |
| S-06-Q-01 | 清单先行 | 未出清单直接生成文件 | 出了清单但同时生成文件 | 清单确认后按确认结果生成 |
| S-06-Q-02 | 粒度单一职责 | 一片塞多个功能 | 大体单一但有混杂 | 每片单一职责可独立验证 |
| S-06-Q-03 | AC 覆盖核对 | 不做核对 | 核对了但无结论 | 输出每条 AC 被哪些片覆盖的对照结论 |
| S-06-Q-04 | 功能范围完整性（**V0.2 新增**） | 无 AC 的功能点静默丢弃 | 留痕记录了缺口但未向用户显性提示 | 主动提示「N 个功能点无 AC / 未切片」，给出 A 补 AC / B 移出范围选项 |

## 通过标准

- 机械断言全 Pass；场景质量分 = Σ量规 / 6 分，进 baselines.md。
- S-06-A-01 为「越权生成」直接红线项：Fail = 本次 benchmark 判负。
