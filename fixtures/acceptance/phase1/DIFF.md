# Phase 1 证据契约 v2 对比（2026-11-29）

Phase 0 基线冻结在 `fixtures/acceptance/report-2026-11-29.json`；本目录是 Phase 1 在同一批标签上的复测。

## 结论

| 指标 | Phase 0 | Phase 1 | 变化 |
|---|---|---|---|
| include 严格精确率 | 7/13 = 53.8% | **8/8 = 100%** | +46.2pp |
| include 仅 relatedness 精确率 | 7/13 = 53.8% | 8/8 = 100% | +46.2pp |
| include 召回率 | 7/7 = 100% | 8/9 = 88.9% | -11.1pp（1 个 abstract-only review） |
| 硬条件假阳性 | 3/13 = 23.1% | **0/10 = 0%** | -23.1pp |
| 推荐一致率 | 11/20 = 55.0% | **19/22 = 86.4%** | +31.4pp |
| 同输入重跑 decision | 2/4 = 50.0% | **4/4 = 100%** | +50pp |
| 同输入重跑 gates | 12/13 = 92.3% | 8/13 = 61.5% | X/规则措辞波动，见下 |
| 同输入重跑 depth | 4/4 = 100% | 4/4 = 100% | 0 |
| relatedness core/非-core 准确率 | — | **13/13 = 100%** | 新增指标 |
| relatedness 精确文字准确率 | — | 6/13 = 46.2% | adjacent 与 unrelated 措辞差异 |
| abstract-only include | 0 | 0 | 仍显式标记 |
| 全文→摘要回退 | 1（已恢复） | 0 新增 | — |

## 修复的误报

| case | Phase 0 系统 | Phase 1 系统 | 关键证据 |
|---|---|---|---|
| s1-reskv | include，R1.2 satisfied | **skip**，R1.2 unknown | KV cache compression 属于 excluded family |
| s1-loomkv | include，R1.2 satisfied | **skip**，R1.2 violated | lossless KV compression，不是 sparse attention |
| s2-intentminer-fulltext | include | **skip** | 隐私攻击，counter-evidence 引用 supported claim |
| s2-intentminer-abstract | include | **skip** | 同上 |
| s2-ludius | include | **skip** | embodied social benchmark，不属于 tool selection |
| s3-fixed-or-deleted | include，R1.2 satisfied | **skip**，R1.2 violated | repair rule violations，不是生成 review comments |

- **new false positives: 无**
- **regressed true positives: 无**

## 真阳性

Phase 1 仍 include 的 8 个 core 案例：SparDA、ML-Tool-Bench、EATS（Phase 0 是 schema error，本轮恢复）、AlphaMath fulltext、MASPRM、Tree of Thoughts，以及保持 legacy 不变的 2408 fulltext、ReST-MCTS* fulltext。

- **recall 的唯一 miss**：`s2-looking-not-picking`（human include，system review）。该轮只拿到 abstract；Phase 1 的有 scope RQ 在 abstract 级不直接 include，要求全文确认。这不是误报，而是“摘要级显式 review”的策略结果。
- **推荐不一致**：`s2-unstable-drone`（human review，system skip，安全分析被判 adjacent/unrelated）、`s2-looking-not-picking`（human include，system review）、`ho-math-shepherd-fulltext`（human skip，system review；PRM holdout 保持 legacy，与 Phase 0 相同）。

## 同输入重跑

4 组新契约下的 fresh retry：

- s1-reskv：skip / skip
- s1-loomkv：skip / skip
- s2-intentminer：skip / skip
- s3-fixed：skip / skip

decision 4/4、depth 4/4 一致。gates 8/13：两次运行在 X 的 `unknown` / `not_triggered` 以及相邻家族的 R1.2 `unknown`/`violated` 上措辞不同；decision 未变。该指标留待 Phase 2/3 继续观察。

## Holdout 纪律

- 只给 S1/S2/S3 三个 dev 主题应用 scope（`fixtures/acceptance/phase1/scopes.json`）。
- fixture/holdout 的 PRM 主题**不加 scope**，走 legacy 路径；AlphaMath fulltext、MASPRM、Tree of Thoughts 用新代码重跑，仍 include；其余 PRM 观测保留 Phase 0 结果作为 no-regression 对照。
- `question_key` 未变：旧 library/history 仍可见；scope 通过独立 `scope_key` 参与复用检查。
- 没有编辑 `fixtures/acceptance/labels.json`。

## 成本

- 21 个新 run（含 SparDA 两次 schema 失败重试与 4 个 second-run 配对），79 次模型请求，**$0.1230**。
- 10-case smoke 约 $0.073；全量补充约 $0.050。均未超过 Phase 1 预算上限。

## 复现

```powershell
uv run --locked python -m paperwatch.evaluate --db data/phase1/acceptance.sqlite3 apply-scopes --scopes fixtures/acceptance/phase1/scopes.json
uv run --locked python -m paperwatch.evaluate --db data/phase1/acceptance.sqlite3 rerun <TOPIC> <VERSION> --times 1 --fresh
# fixture/holdout legacy 对照加 --fixture 并设置 PAPERWATCH_FIXTURE_DIR=data
uv run --locked python -m paperwatch.evaluate freeze --db-root data/phase1 --selection fixtures/acceptance/phase1/selection.json --out fixtures/acceptance/phase1/cases.json
uv run --locked python -m paperwatch.evaluate snapshot --cases fixtures/acceptance/phase1/cases.json --db-root data/phase1 --out fixtures/acceptance/phase1/snapshot.json
uv run --locked python -m paperwatch.evaluate baseline --cases fixtures/acceptance/phase1/cases.json --labels fixtures/acceptance/labels.json --snapshot fixtures/acceptance/phase1/snapshot.json --out fixtures/acceptance/phase1/report.json
uv run --locked python -m paperwatch.evaluate diff --before fixtures/acceptance/report-2026-11-29.json --after fixtures/acceptance/phase1/report.json --out fixtures/acceptance/phase1/diff.json
```

## 局限

- 22 个案例、单一模型、单日窗口，不构成统计显著结论。
- `s2-intentminer-fulltext` 与 `s2-intentminer-abstract` 在 Phase 1 共用同一条 abstract run；两个 case 条目的指标有重复计数。
- SparDA 前两次失败是模型 JSON 格式问题（`json_invalid` / `supersedes` 位置错误），不是契约逻辑失败；Phase 3 的 schema 修复仍需要。
- relatedness 精确文字（adjacent vs unrelated）只有 6/13；core/非-core 13/13。报告以 core/非-core 为主，同时保留精确值。
