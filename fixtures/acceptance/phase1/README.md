# Phase 1 证据契约复测

本目录是 Phase 0 基线的同标签复测，用于比较“证据契约 v2”前后的误报、召回、一致性与推荐。

## 文件

| 文件 | 作用 |
|---|---|
| `scopes.json` | 只作用于 S1/S2/S3 的 Scope Contract（central concept、allowed adjacent、excluded families、central_rules） |
| `selection.json` | 22 个 case 的 Phase 1 run 映射；dev 用新 run，PRM holdout 保留 Phase 0 legacy run |
| `cases.json` | 从 `data/phase1` 只读导出的冻结案例 |
| `snapshot.json` | Phase 1 系统输出与遥测 |
| `report.json` | 机器可读指标 |
| `diff.json` | Phase 0 vs Phase 1 的指标与逐 case 差异 |
| `DIFF.md` | 人读对比与结论 |

Phase 0 的 `fixtures/acceptance/{cases.json,labels.json,snapshots/2026-11-29.json,report-2026-11-29.json,BASELINE.md}` 保持冻结，不覆盖。

## Scope 应用

Phase 1 只给 dev 主题（S1/S2/S3）写入 scope：

```powershell
uv run --locked python -m paperwatch.evaluate --db data/phase1/acceptance.sqlite3 apply-scopes --scopes fixtures/acceptance/phase1/scopes.json
```

fixture/holdout 的 PRM 主题**不加 scope**，作为 legacy no-regression 对照。`question_key` 不变；scope 通过独立 `scope_key` 参与复用/prior/reading-history 过滤，旧 library/history 仍可见。

## 复测命令

```powershell
# dev：真实 arXiv
uv run --locked python -m paperwatch.evaluate --db data/phase1/acceptance.sqlite3 rerun <TOPIC> <VERSION> --times 1 --fresh

# PRM holdout：本地官方 PDF
$env:PAPERWATCH_FIXTURE_DIR="data"
uv run --locked python -m paperwatch.evaluate --db data/phase1/fixture.sqlite3 rerun <TOPIC> <VERSION> --times 1 --fresh --fixture

# 生成指标与 diff
uv run --locked python -m paperwatch.evaluate freeze --db-root data/phase1 --selection fixtures/acceptance/phase1/selection.json --out fixtures/acceptance/phase1/cases.json
uv run --locked python -m paperwatch.evaluate snapshot --cases fixtures/acceptance/phase1/cases.json --db-root data/phase1 --out fixtures/acceptance/phase1/snapshot.json
uv run --locked python -m paperwatch.evaluate baseline --cases fixtures/acceptance/phase1/cases.json --labels fixtures/acceptance/labels.json --snapshot fixtures/acceptance/phase1/snapshot.json --out fixtures/acceptance/phase1/report.json
uv run --locked python -m paperwatch.evaluate diff --before fixtures/acceptance/report-2026-11-29.json --after fixtures/acceptance/phase1/report.json --out fixtures/acceptance/phase1/diff.json
```

## 结果摘要

- 6 个已知 include 误报全部修复；new FP = 0；regressed TP = 0。
- include 严格精确率 7/13 → 8/8；gate FP 3/13 → 0/10；推荐一致率 11/20 → 19/22；同输入 decision 2/4 → 4/4。
- 唯一 recall miss 是 `s2-looking-not-picking`（abstract-only review），不是误报。
- 成本：21 个 run / 79 次请求 / $0.1230。

详见 [DIFF.md](DIFF.md)。

## 维护

- 不要编辑 `snapshot.json`/`report.json`/`diff.json`；它们由命令生成。
- 修改 scope 后要重新 apply-scopes、重跑、重算；旧 run 仍保留在库中供审计。
- 新增标签请写新的 dated 文件，不要修改 Phase 0 的 `labels.json`。
