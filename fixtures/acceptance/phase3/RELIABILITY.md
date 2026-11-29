# Phase 3 可靠性与费用复测（2026-11-29）

本目录记录 Phase 3 的离线重放、14 页 PDF 连续 5 次分析和一次小主题 live 抽样；Phase 0/1/2 的冻结报告不被覆盖。

## 实现要点

- **确定性修复**：`repair.py` 在校验前修 JSON 语法（代码围栏、重复/缺失/尾逗号、多余右括号、游离引号/token、extra data），删除 schema 未定义字段，按 `max_length` 截断超长文本/列表；不做类型强制、枚举猜测、最小长度补值。修复成功写 `schema_repaired`，原始 `raw` 仍保存。
- **字段级重试**：修复后仍失败且错误集中在 ≤2 个顶层字段时，只重问这些字段（缩小 schema）并合并；一次重试预算与 transport 共享。根级/多字段错误回退整包重试。
- **transport**：细分 connect/read/write 超时；传输重试前短抖动退避（最多一次）；事件记录 `error_class`/`delay_ms`。
- **PDF**：`pdf_worker` v2 逐页容错；`extract_pages` 返回 `PageSet(pages, failed, text_capped, total)`；上传 PDF 保存页行数（schema v11 `document_pages`）；`document_analysis` 按 ≤4 页/≤12KB 分块，使用全局行号，合并去重并记录覆盖。
- **记账**：`requests.usage.basis` 标注 actual/estimated/remote_unknown；`Store.accounting` 汇总 reserved/charged/actual/estimated/unused；未知失败仍按预留上界保守结算。
- **审查修复**：legacy 行分块在达到 6 块后不再继续追加；deadline `guard()` 只中断后续块、保留已成功块的部分结果；text-capped 页不再计入 `pages_ok`。

## 离线重放（Phase 1 库，只读）

`evaluate --db data/phase1/acceptance.sqlite3 repair`：

- 117 条原始响应（101 ok / 16 malformed）。
- 16 条 malformed 中 **13 条被确定性修复并直接通过 schema**；3 条仍需重试：1 条可字段重试（`evidence_ids` 类型错误），2 条结构有歧义。
- 修复类型：`drop` 10、`comma` 8、`trailing_data` 4、`truncate` 2。
- 投影 schema 重试率：**13.68% → 2.56%**（3/117）。

## 小主题 live 抽样（S2 工具使用）

`evaluate live --topic a2334632667b49038a7b101da8fc1671 --times 1`：

| 指标 | 结果 |
|---|---|
| 请求 / 费用 | 20 / $0.0306 |
| `schema_repaired` | 3（未多花请求） |
| `schema_rejected` → `field_retry` | 1 → 1（`proposal.reading.metric` 类型错误） |
| 整包 `schema_retry` | 0 |
| schema 重试率（含字段重试） | 1/20 = **5.0%** |
| 结果 | `partial`（1 条 malformed 已由字段重试修复） |

## 14 页 PDF 连续 5 次

`evaluate document --pdf data/2512.14166v3.pdf --times 5 --budget 0.03`（Phase 0 库的副本）：

| 次 | 状态 | 请求 | 费用 | 块/成功 | 覆盖 |
|---|---|---|---|---|---|
| 1 | completed | 5 | $0.00856 | 5/5 | 第 1–14 页 |
| 2 | completed | 5 | $0.00905 | 5/5 | 第 1–14 页 |
| 3 | completed | 5 | $0.00893 | 5/5 | 第 1–14 页 |
| 4 | completed | 5 | $0.00876 | 5/5 | 第 1–14 页 |
| 5 | completed | 5 | $0.00887 | 5/5 | 第 1–14 页 |

- **5/5 完成**，合计 25 请求 / **$0.0442**；每次 `scope` 都写明“已分析第 1–14 页；总页数 14”。
- 对比：Phase 0 对同一类上传 PDF（44k 字符、单次请求）连续 5 次 `Model transport failed`，记账 $0.0839。
- 一次修复前的运行出现 `TypeError`：字段重试合并后把 Pydantic 对象直接送入 `json.dumps`。已修复为 `model_dump()` 合并，并新增 `test_field_retry_merges_model_lists`。

## 记账快照

`evaluate --db data/phase3/acceptance.sqlite3 reliability`（Phase 0 副本 + 本轮新增运行，混合旧行）：

- requests 234：ok 207、malformed 19、error 8。
- reserved **1.5795** / charged **0.4675** / actual **0.3593** / estimated **0.1082** / 预留未用 **1.1120**。
- by_basis：actual 226、estimated 8；旧行无 `basis` 时按是否有 token 计数回退。
- documents：17 次分析，completed 11、partial 1、error 5；11 次带 coverage，失败块 0（本轮新增运行）。

## 复现

```powershell
uv run --locked python -m paperwatch.evaluate --db data/phase1/acceptance.sqlite3 repair --out fixtures/acceptance/phase3/repair-replay.json
uv run --locked python -m paperwatch.evaluate --db data/phase3/acceptance.sqlite3 reliability --out fixtures/acceptance/phase3/reliability.json
uv run --locked python -m paperwatch.evaluate --db data/phase3/acceptance.sqlite3 document --topic <TOPIC> --pdf data/2512.14166v3.pdf --times 5 --budget 0.03 --out data/phase3/document-runs.json
uv run --locked python -m paperwatch.evaluate --db data/phase3/acceptance.sqlite3 live --topic <S2_TOPIC> --times 1 --out data/phase3/live-round.json
```

## 已知限制

- live 抽样只覆盖一个主题、单日、单模型；不构成统计显著结论。
- 离线重放的 16 条 malformed 来自 Phase 1 的定向重跑，样本偏向 SparDA/工具主题；生产实现后仍需在更多真实运行中复测。
- 两条结构有歧义的对象包装（`[0,3]},{"contribution":...`）没有做“自动拆包”修复，保守地交给字段/整包重试。
- `DOC_CHUNK_LIMIT=6` 时超长 PDF 只分析前 6 块；未覆盖页会在 `coverage.uncovered_pages` 与 `scope` 中列出。旧文档没有页边界时按行分块，覆盖粒度为行。
- 研究全文仍只发检索片段，不分块；PDF 部分解析只影响可检索页范围。
- 字段级重试失败后不再整包重试（一次重试共享），可能比旧行为少一次机会。
