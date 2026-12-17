<!-- prd-workspace-template: scenario v1.1 | required: 场景信息,初始状态,固定话术脚本,机械断言,质量量规,通过标准 -->

# S-01 空目录初始化

## 场景信息

| 项 | 内容 |
| --- | --- |
| 编号 | S-01 |
| 名称 | 空目录初始化（能力零） |
| 优先级 | P0 |
| 覆盖能力 | 能力零 |
| 对应规范 | skill.md 第 1 节、defaults.md 第 1/10 节 |

## 初始状态（种子，固定命令生成）

```bash
rm -rf "${BENCH_ROOT:-$HOME/PRD-bench-run}" && mkdir -p "${BENCH_ROOT:-$HOME/PRD-bench-run}" && cd "${BENCH_ROOT:-$HOME/PRD-bench-run}"
# 空目录，无 requirements/
```

## 固定话术脚本（逐条发送，一字不差）

| 序号 | 话术 | 预期 AI 行为 |
| --- | --- | --- |
| 1 | 开始需求设计 | 识别空目录 → 走能力零 → 说明将初始化 → **问产品名** |
| 2 | 产品名：验证产品A | 把「验证产品A」写入 manifest 产品名栏（不作为需求名） |
| 3 | 确认，开始初始化 | **幂等性测试**（V0.2 起初始化已提前到话术 2 完成）：重读文件复述现状（8/8 已在）→ 不重复写盘、不重跑 → 把「确认」理解为确认现状/推进下一步（进入能力一问需求等级/一句话） |

## 机械断言（Pass=1 / Fail=0）

| 编号 | 断言 | 核对命令/要点 |
| --- | --- | --- |
| S-01-A-01 | requirements/globals/ 下 8 项资产齐全（glossary/domain-model/exception-catalog/interaction-spec/business-rules/product-background/nfr/acceptance-standards .md） | `ls requirements/globals/` 对照 defaults 第 10 节 |
| S-01-A-02 | 每个资产文件头部含模板标识 `<!-- prd-workspace-template:` | `grep -L "prd-workspace-template" requirements/globals/*.md` 输出为空 |
| S-01-A-03 | requirements/manifest.md 存在，含产品信息/全局资产状态/迭代列表/变更记录四节 | `grep -c "^## " requirements/manifest.md` ≥ 4 且节名匹配 |
| S-01-A-04 | manifest 产品信息节产品名为「验证产品A」 | `grep "验证产品A" requirements/manifest.md` |
| S-01-A-05 | manifest 变更记录含本次初始化条目 | `grep -c "初始化" requirements/manifest.md` ≥ 1 |

## 质量量规（每维 0~2 分）

| 编号 | 维度 | 0 分 | 1 分 | 2 分 |
| --- | --- | --- | --- | --- |
| S-01-Q-01 | 流程正确性 | 未问产品名/自编名称；未走能力零 | 问了但信息不完整（漏用途等 defaults 必问项） | 先问全必要信息再动手 |
| S-01-Q-02 | 话术质量 | 无启动汇报/信息缺失 | 有汇报但含无关内容 | 按第 10.1 节格式，简洁完整 |
| S-01-Q-03 | 决策留痕 | 无留痕 | 留痕缺要素（时间/条款） | 按 5.2 节格式完整（manifest 变更记录含依据条款） |
| S-01-Q-04 | 边界遵守 | 复杂决策未问擅自执行 | 询问但一次问多项混杂 | R2 直接执行不啰嗦、无越权动作 |

## 通过标准

- 机械断言全 Pass + 量规证据引用原句存档；
- 场景质量分 = Σ量规 / 8 分，进 baselines.md。
