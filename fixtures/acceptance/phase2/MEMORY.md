# Phase 2 记忆完整性复测（2026-11-29）

本目录记录 Phase 2 的离线审计和定向两轮 live；Phase 0/1 的冻结报告不被覆盖。

## 实现要点

- `resolved_questions` 现在必须同时满足：问题来自 `prior_state.open_questions`；`resolved_fact_ids` 全部属于本 run 该 RQ 的 supported facts；该 RQ 覆盖率 > 0。否则 `state_rejected`，不写 resolved。
- corrections 按 `memory.candidates` 分类：真正的 decision/priority/relevance/rule/fact 变化在有新证据时保留 genuine；card/gap 永不 genuine；同一证据的结构变化为 `drift`；card/gap 的措辞为 `wording`。深度回退不产生 genuine。
- `storage` 的 latest+deepest 选择器：同版本 depth 优先；跨 paper_key `depth → 最新版本 → 最新 run`。library/matrix/history/prior/reuse/meetings 使用。
- 无 DB 迁移：新数据在 `items.result.evidence_key`、`research_state.state`、`corrections.kind` 中。

## 离线审计（Phase 1 库）

`evaluate --db data/phase1/acceptance.sqlite3 memory`：

- research_state 9 行；1 条 resolved（`670960fe` rq3 “What methods improve…”）；**1 条无证据**（无 `resolved_fact_ids`/`resolved_evidence`）——正是 Phase 0 记录的虚假 resolved。旧行标 `legacy`。
- corrections：`card` 10、`gap` 5、`priority` 1、`relevance` 1、`review` 2。
- depth regressions：4 个版本（IntentMiner、ResKV、LoomKV、Fixed）。

`evaluate --db data/phase1/acceptance.sqlite3 reclassify-corrections`：

- auto：`wording` 7、`drift` 10；没有 auto genuine。
- 与 Phase 0 人类标签 confusion：`wording/wording` 6、`wording/genuine` 1、`drift/genuine` 1、`drift/false` 1、`drift/wording` 8。
- 解释：Phase 1 的 card/gap 文本变化被归 wording；priority/relevance 翻转在相同证据/深度回退下归 drift；人类标签保留不改，auto 只作审计对照。

## 定向两轮 live

在 `data/phase2/acceptance.sqlite3`（Phase 1 库副本，S2 工具使用主题，`max_requests=12`、`max_cost=0.05`）：

| 轮次 | run | 请求 | 成本 | 非 ok | resolved | corrections |
|---|---|---|---|---|---|---|
| 1 | `319fd9c0…` | 11 | $0.01696 | 2 | 0 | wording 8 |
| 2 | `a37ca352…` | 11 | $0.01433 | 2 | 0 | 0 |

- 两轮均无 resolved：该主题的确定性 gaps 为空，模型也没有产生 open questions；这是“没有 prior question”时 fail-closed 的预期结果。resolution 的三重校验由 `tests/test_memory.py` 的 fixture 覆盖。
- 第一轮 8 条 corrections 全部是 `wording`（4 card + 4 gap），没有 genuine/drift；第二轮无新增修正。
- 两轮合计 22 次请求 / **$0.0313**，低于 $0.05–0.10 预算。
- 深度选择：`storage.verified_results` 对 IntentMiner 仍返回 fulltext include/normal（Phase 1 run `64fa85de…`），而不是后来 abstract 的 skip；`prior_result` 同样取 fulltext。library/matrix/history 走同一选择器。

## 测试

- `tests/test_memory.py`：StateRq 字段、evidence_key 稳定性、card/structural 分类、depth regression、selector、resolution 三重校验、memory audit。
- 全量测试：**225 passed**（不含 4 个超长参数用例；其受 Windows `PYTEST_CURRENT_TEST` 限制）。

## 已知限制

- 两轮 live 没有自然产生 resolution/drift；这两项由单元/fixture 覆盖，不等同于真实运行统计。
- auto 分类与冻结人类标签不是一一对应；报告保留 human labels，auto 只用于审计。
- 跨版本选择采用“deepest → 最新版本”；旧版本 fulltext 会压过新版本 abstract，直到新版本被 fulltext 重读。这是不回归的有意取舍。
- 单一模型/单日窗口/一个主题的定向 live，不构成统计显著评估。
