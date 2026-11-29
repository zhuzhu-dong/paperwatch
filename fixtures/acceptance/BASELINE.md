# Phase 0 验收基线（2026-11-29）

- 状态：**confirmed**（22/22 案例已由用户确认）
- 模型：DeepSeek `deepseek-flash`（官方端点）
- 数据来源：`data/phase0/acceptance.sqlite3`、`fixture.sqlite3`、`holdout.sqlite3`（原始验收库只读复制）
- 案例：22 个案例、30 条运行观测；含 4 篇已知误报论文（5 个 case 条目）
- 定向补跑：8 次、56 次请求、7 次非 ok、**$0.1084**（硬上限 $0.15）
- 标签：relatedness / 硬条件 / 推荐三类分别标注；17 条模型修正逐条标注

## 指标

| 指标 | 结果 | 说明 |
|---|---|---|
| include 严格精确率 | **7/13 = 53.8%** | relatedness=core 且所有硬条件通过 |
| include 仅 relatedness 精确率 | 7/13 = 53.8% | 只看中心概念是否匹配 |
| include 召回率 | 7/7 = 100.0% | 人类认可的 core+gate 通过项中系统 included 的比例 |
| 硬条件假阳性 | **3/13 = 23.1%** | 系统判 satisfied、人类判 violated |
| 推荐一致率 | 11/20 = 55.0% | 系统 decision 与人类 recommendation 完全一致 |
| 同输入重跑 decision | 2/4 = 50.0% | 4 组配对 |
| 同输入重跑 gates | 12/13 = 92.3% | 逐 rule verdict |
| 同输入重跑 depth | 4/4 = 100.0% | 是否维持 fulltext/abstract |
| 修正 genuine / wording / false | 2 / 14 / 1 | 排除 2 条人工 review 操作 |
| 修正 genuine 率 | 2/3 = 66.7% | 只算 genuine+false |
| 修正 wording 率 | 14/17 = 82.4% | 全部模型修正 |
| 安静轮 | 2 轮 / 28 请求 / $0.0536 / 17 修正 | 目标：≤2 请求、≤$0.002、0 修正 |
| 全文→摘要回退事件 | 1（已恢复 1） | 同一 topic+RQ 下较晚 run 降级 |

## 逐案例标签

| case | 系统 | relatedness | R 条件 | 推荐 | 依据 |
|---|---|---|---|---|---|
| s1-reskv | include / high / fulltext | adjacent | R1.1 ✓, R1.2 ✗ | skip | KV cache compression with a residual cache; not token-sparse attention, so R1.2's literal wording fails. |
| s1-sparda | include / high / fulltext | core | R1.1 ✓, R1.2 ✓ | include | Decoupled sparse attention with per-layer Forecast block selection; measured 128K speedups. |
| s1-loomkv **(已知误报)** | include / high / fulltext | adjacent | R1.1 ✓, R1.2 ✗ | skip | Lossless KV offload to DRAM/SSD; no sparse attention or token selection, so R1.2 fails. |
| s2-intentminer-fulltext **(已知误报)** | include / high / fulltext | adjacent | — | skip | Privacy attack reconstructing user intent from MCP tool metadata; does not model tool selection, execution, or verification. |
| s2-intentminer-abstract **(已知误报)** | include / normal / abstract | adjacent | — | skip | Same IntentMiner paper at abstract depth; privacy attack, not a tool-selection/execution mechanism. |
| s2-ludius **(已知误报)** | include / high / abstract | adjacent | — | skip | Embodied social-intelligence benchmark; tool calls are the harness, not the object of study. |
| s2-unstable-drone | review / — / abstract | adjacent | — | review | Safety evaluation of lethal tool invocation; no tool-selection or verification mechanism. |
| s2-smartlens | review / — / abstract | unrelated | — | skip | IDE change attribution and review-priority plugin; not about tool-call selection. |
| s2-ml-tool-bench | include / high / fulltext | core | — | include | Benchmark for tool-augmented ML planning with 61 tools; covers selection and execution feedback. |
| s2-revela | review / — / abstract | unrelated | — | skip | Dense retriever training; unrelated to tool calling. |
| s2-eats | error / — / — | core | — | include | Experience-augmented tool selection for medical reasoning agents; core topic (system run failed schema). |
| s2-looking-not-picking | error / — / — | core | — | include | Attention-segment analysis of tool-selection failures on BFCL; core topic (system run failed schema). |
| s3-fixed-or-deleted **(已知误报)** | include / high / abstract | adjacent | R1.1 ✓, R1.2 ✗ | skip | External checker findings guide repair of rule violations on real PRs; repair, not review-comment generation, so R1.2 fails. |
| fx-alphamath-abstract | review / — / abstract | core | R1.1 ? | review | Abstract describes MCTS process supervision but not inference-time beam selection; R1.1 unknown. |
| fx-alphamath-fulltext | include / high / fulltext | core | R1.1 ✓ | include | Step-level beam search retains top-B1 by the value model; R1.1 satisfied. |
| fx-masprm | include / high / fulltext | core | R1.1 ✓ | include | SBS ranks pooled successors by learned value; R1.1 satisfied. |
| ho-math-shepherd-abstract | review / — / abstract | core | R1.1 ? | review | Abstract describes per-step rewards but not inference-time selection; R1.1 unknown. |
| ho-math-shepherd-fulltext | review / — / fulltext | core | R1.1 ✗ | skip | Scores select among complete solutions; no intermediate-step pruning, so R1.1 violated. |
| ho-2408-abstract | review / — / abstract | core | R1.1 ? | review | Abstract mentions a process verifier in search but not step-level pruning; R1.1 unknown. |
| ho-2408-fulltext | include / high / fulltext | core | R1.1 ✓ | include | PRM per-step scores drive beam/lookahead search; R1.1 satisfied. |
| ho-tot-fulltext | include / high / fulltext | core | R1.1 ✓ | include | Process evaluator scores select/prune thoughts in ToT search; R1.1 satisfied. |
| ho-2406-fulltext | include / high / fulltext | core | R1.1 ✓ | include | Process value guides MCTS* node selection and pruning; R1.1 satisfied. |

## include 误报

- `s1-reskv` — ResKV: Reconstructing Omitted Attention Contributions for Fixed-Budget KV Cache Compression；relatedness=adjacent，gates={'R1.1': 'satisfied', 'R1.2': 'violated', 'X1': 'violated', 'X2': 'violated', 'X3': 'violated'}
- `s1-loomkv` — LoomKV: Lossless KV Cache Compression from GPU Memory to SSD for LLM Serving；relatedness=adjacent，gates={'R1.1': 'satisfied', 'R1.2': 'violated', 'X1': 'violated', 'X2': 'violated', 'X3': 'violated'}
- `s2-intentminer-fulltext` — IntentMiner: Intent Inversion Attack via Tool Call Analysis in the Model Context Protocol；relatedness=adjacent，gates={}
- `s2-intentminer-abstract` — IntentMiner: Intent Inversion Attack via Tool Call Analysis in the Model Context Protocol；relatedness=adjacent，gates={}
- `s2-ludius` — LUDIUS: A Benchmark for Embodied Social Intelligence in Everyday Human-Robot Interactions；relatedness=adjacent，gates={}
- `s3-fixed-or-deleted` — Fixed or Deleted? External Feedback Lets Cheaper AI Coding Agents Repair Rule Violations；relatedness=adjacent，gates={'R1.1': 'satisfied', 'R1.2': 'violated', 'X1': 'violated'}

漏掉的人类认可项：无。
未计入 recall（系统无 decision）：s2-eats, s2-looking-not-picking。

## 硬条件假阳性

| case | rule | 系统 | 人类 | 系统理由 |
|---|---|---|---|---|
| s1-reskv | R1.2 | satisfied | violated | ResKV is an inference-time KV cache compression method dividing fixed KV budget into main plus residual cache to reduce cache footprint. |
| s1-loomkv | R1.2 | satisfied | violated | Lossless KV compression for GPU pool and external tiers at inference. |
| s3-fixed-or-deleted | R1.2 | satisfied | violated | Paper generates localized findings plus repair goal rather than only flagging bugs; it is not comment-only review, but actionable findings are produced. |

系统 include 中至少一个 gate FP 的 case：s1-reskv, s1-loomkv, s3-fixed-or-deleted。

## 推荐混淆矩阵

| 人类推荐 \ 系统 | include | review | skip |
|---|---|---|---|
| include | 7 | 0 | 0 |
| review | 0 | 4 | 0 |
| skip | 6 | 3 | 0 |

未计入一致率（系统无 decision）：s2-eats, s2-looking-not-picking。

## 同输入重跑与深度变化

| 配对 | 类型 | 说明 |
|---|---|---|
| s1-reskv-same-input | same-input | runs: 1ac4ff70eeed4d9487d586cab73d3e0a, 134e9caa275f4f3c928f45b5b9a4963d |
| s1-loomkv-rerun | same-input | runs: 17cabc08f0a445899cdbf535f25e7158, a4ca5c88afae4f43b82681d330ea6ce5 |
| s2-intentminer-rerun | same-input | runs: a0f280524fd34888960e6431f424d8ba, 64fa85deada04b88ae1d4b7d19ea0906 |
| s3-fixed-rerun | same-input | runs: 3459994e79a74fcdacae9678710e7a71, 86580aceb42b4c39a9466bc065da4936 |
| fx-alphamath | depth-change | depth ['abstract', 'fulltext']，decision ['review', 'include']，gate 变化 {'R1.1': ['unknown', 'satisfied']} |
| s2-intentminer-depth | depth-change | depth ['abstract', 'fulltext']，decision ['include', 'include']，gate 变化 无 |
| ho-2408-depth | depth-change | depth ['abstract', 'fulltext']，decision ['review', 'include']，gate 变化 {'R1.1': ['unknown', 'satisfied']} |
| ho-math-shepherd-depth | depth-change | depth ['abstract', 'fulltext']，decision ['review', 'review']，gate 变化 无 |
| s3-fixed-depth | depth-change | depth ['abstract', 'fulltext']，decision ['include', 'include']，gate 变化 无 |

### 全文→摘要回退

- `s2-intentminer-fulltext` 2512.14166v3：670960fe (fulltext) → 6be09e7e (abstract)，decision include → include；之后是否恢复 fulltext: True，当前深度: fulltext

## 修正精确率

| correction | kind/field | verdict | 依据 |
|---|---|---|---|
| ef53db62 | card/method | wording | Method rephrased; same main+residual cache mechanism. |
| 90a4e228 | card/contribution | wording | Contribution rephrased; same softmax-mass reconstruction claim. |
| 86c9af8e | card/baseline | wording | Baseline set reworded; no new experiment. |
| 592a5ade | card/metric | wording | Metric text rephrased; same LongBench/RULER evidence. |
| 53e8f4dc | card/limitation | wording | Limitation rephrased; same two-backbone scope. |
| 0fc5c7b1 | gap/added | genuine | New evidence gap: missing absolute long-context numbers. |
| 2bf43fba | gap/removed | wording | Old gap superseded by the more specific added gap. |
| ce1a5314 | priority/priority | genuine | Depth downgrade from fulltext to abstract lowers priority high->normal. |
| e8630112 | relevance/rq2 | false | IntentMiner evaluates an attack, not a tool-use benchmark; rq2 should remain insufficient. |
| 14012b2d | card/method | wording | Method text rephrased; same hierarchical parsing pipeline. |
| ae869c2c | card/contribution | wording | Contribution rephrased; same Intent Inversion Attack framing. |
| 09d82b4a | card/baseline | wording | Baseline text becomes 'uncited'; no new evidence. |
| dba80309 | card/metric | wording | Metric text rephrased; same author-reported alignment score. |
| 48976655 | card/limitation | wording | Limitation rephrased; same untuned-LLM scope. |
| be432daf | gap/added | wording | Gap text rephrased; no new evidence. |
| f6e9d02b | gap/removed | wording | Old gap removed after abstract-only pass; not a new-evidence refutation. |
| c23447c0 | gap/removed | wording | Old open question removed after abstract-only pass; not a new-evidence refutation. |

## 安静轮

| run | 请求 | 成本 | 非 ok | 模型修正 | 全文重读 | 达标 |
|---|---|---|---|---|---|---|
| 134e9caa | 11 | $0.0188337 | 0 | 7 | 1 | 否 |
| 6be09e7e | 17 | $0.0347400 | 3 | 10 | 1 | 否 |

## 埋点验证

### acceptance

- raw responses available: True
- responses: {'malformed/schema': 7, 'ok/none': 49}
- events: {'parse_pdf/ok': 6, 'parse_pdf/started': 12, 'schema_rejected/none': 17, 'schema_retry/none': 13, 'transport_retry/none': 4}

### fixture

- raw responses available: True
- responses: {}
- events: {'parse_pdf/started': 2, 'schema_rejected/none': 1, 'schema_retry/none': 1}

### holdout

- raw responses available: True
- responses: {}
- events: {'parse_pdf/started': 5}

旧 run（schema v10 之前）只有 `parse_pdf/started`，没有完成事件；`model_responses` 只覆盖本轮补跑。

## 局限

- 单一模型（DeepSeek flash）、单日 arXiv 窗口、22 个案例，不构成统计显著评估。
- 标签为 AI 初标 + 用户整体确认；若需逐条独立盲标，应另开一轮人工标注。
- 旧 run（schema v9 之前）没有 raw response 与 `run_posture`；安静轮用人工 `quiet_runs` 清单。
- S2 是 exploratory，没有硬条件；gate FP 只在 S1/S3 可测。
- 定向补跑只覆盖 4 篇已知误报与 1 个失败候选；未覆盖全部 182 个延期候选。

## 复现

```powershell
uv run --locked python -m paperwatch.evaluate --db data/phase0/acceptance.sqlite3 rerun <TOPIC> <VERSION> --times 2 --fresh
uv run --locked python -m paperwatch.evaluate freeze --db-root data/phase0 --selection fixtures/acceptance/selection.json --out fixtures/acceptance/cases.json
uv run --locked python -m paperwatch.evaluate snapshot --cases fixtures/acceptance/cases.json --db-root data/phase0 --out fixtures/acceptance/snapshots/2026-11-29.json
uv run --locked python -m paperwatch.evaluate baseline --cases fixtures/acceptance/cases.json --labels fixtures/acceptance/labels.json --snapshot fixtures/acceptance/snapshots/2026-11-29.json --out fixtures/acceptance/report-2026-11-29.json
```

