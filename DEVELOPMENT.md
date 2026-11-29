# 开发进度与接手说明

更新时间：2026-11-28（赛事开发阶段）。本文件记录当前实现的**真实状态**、验证依据、与 `DESIGN.md` 的偏差及下一步顺序。判断以仓库代码和实际运行结果为准；`VALIDATION.md` 中较早的记录仅供追溯。

## 1. 当前完成度

| 需求 | 状态 | 实际能力与验证依据 |
| --- | --- | --- |
| F01 课题初始化、配置确认、两种模式、手动/定时 | 可用 | `POST /api/topics/draft` 调真实模型生成 `TopicDraft`；确认后版本化保存；`focused`/`exploratory` 均可用；`web.schedule` 按 `interval_minutes` 触发。定时触发仅有代码路径，尚无真实定时轨迹。 |
| F02 arXiv 监测、有限扩展、去重、覆盖 | 可用 | `discovery.scan` 按 `lastUpdatedDate` 分页、48h 回扫、窗口水位、部分窗口不推进；每次运行最多 2 条扩展查询并记录 rationale/独有候选。真实 live（2026-11-28）两条固定查询完成、两条扩展生成 96 个独有候选并参与初筛配额；旧式查询现按课题全部 RQ 记录归属。轨迹：`traces/live-2026-11-28.jsonl`、`traces/arxiv-live-retest.jsonl`。 |
| F03 统一初筛、深度准入、证据定位、核查、修复 | 可用（有随机性） | `research.investigate`：初筛只排序；深度项先 `get_fulltext` 再按缺口 `search_fulltext`；独立 `verify`；至多 2 次修复检索。证据按页偏移 + 整页 SHA-256 定位；quote 为句界窗口。真实 live 中 3 篇深度调查、2 篇经全文证据推荐；留出集全文组 3 篇推荐均含可回查原文事实。轨迹：`traces/live-2026-11-28.jsonl`、`traces/holdout-2026-11-28-complete.jsonl`、`traces/rq-path-fixture.jsonl`。 |
| F04 按 RQ 历史关联、差异与条件性建议 | 可用（质量有波动） | 启动时冻结 `runs.snapshot`；按 RQ 文本完全一致取每篇最新成功核查；比较与比较核查均独立调用；仅保留双侧有依据的差异及依赖它的建议。真实 live 运行中 2 篇推荐各得到 1 条通过核查的双侧差异，建议可保留；比较核查全否时有一次简化重提案，建议全否时重核一次。仍存在跨运行波动，见 `VALIDATION.md`。 |
| F05 简报、RQ 文献库、人工复核 | 基本可用 | 简报按 RQ 分组，含横向比较矩阵、阅读判断/跨论文差异/阅读建议/结论边界、关联判断、决定性条件/排除规则状态、计数、成本、覆盖、事实引文、双侧差异、候选基线、阅读卡片（全文/摘要级）、待确认与附录；库支持 RQ/decision/priority/已排除过滤、人工复核与卡片文本搜索。复核 `confirm/exclude/note/restore` 追加记录；`exclude` 按论文（跨版本）从库中隐藏并在后续历史中使用。 |
| F06 权限、预算、次数、停止、事务、审计 | 可用 | 模型/来源请求前检查预算、截止、次数；请求账本记录预留与实际用量；`stop` 取消任务并拒绝后续提交；事件可追溯。Step 3 增加可选周期预算 `Topic.cycle_cost`（花费从请求账本派生）与每轮 `run_terminated` 终止理由。`tests/test_pipeline.py` 覆盖停止、预算拒绝、PDF 子进程终止、非公网地址拒绝。 |
| F07 评估与交付 | 部分 | `evaluate.py` 支持配对实验、评分、清单和轨迹导出；已有真实 DeepSeek 留出运行、真实 live 闭环（发现→深度调查→比较→简报）与官方 PDF 引文回查。人工标注、官方 Trap Pack、演示视频、公开提交仍未完成。 |

## 2. 架构与文件

| 文件 | 职责 |
| --- | --- |
| `domain.py` | 共享 Pydantic 类型：`Topic`、`Question`、`Proposal`、`Triage`、`Verification`、`Comparison` 等；严格枚举/长度/数量约束。 |
| `discovery.py` | arXiv Atom 分页与水位、固定/扩展查询、去重、`FixtureSource`、查询构造与转义。 |
| `evidence.py` | 文本规范化（NFC/ligature/代理码元）、PDF 子进程解析、FTS5 检索、句界证据窗口、页偏移与哈希。 |
| `research.py` | LangGraph 单篇事实图（prepare/analyze/verify/repair）与图外历史比较/比较核查、裁决。 |
| `matrix.py` | 运行级横向矩阵：确定性拼表、历史全文行、全局边界、每 RQ 模型综合与独立核查、事实索引。 |
| `application.py` | 运行编排（种子→冻结快照→发现→初筛→深度队列→复用→简报）、`start/stop`、Markdown 简报。 |
| `tools.py` | 来源网关（HTTPS/白名单/实际连接地址校验）、模型调用与格式重试、预算/截止/请求账本。 |
| `storage.py` | SQLite 表、revision/run/item/event/request/review、`item_reading` 阅读卡镜像、`run_matrix` 横向矩阵、历史库最新核查选择。 |
| `web.py` | FastAPI 路由：课题、运行、事件、预算、简报、证据、库、复核、调度；同源 JSON 校验。 |
| `evaluate.py` | 摘要组/全文组配对、指标、`brief`/`trace`/`manifest` 子命令。 |
| `frontend/` | 正式工作台的 HTML、CSS 与原生 JS；页面路由、配置、监控、课题资料库与账号入口。 |

### 与 DESIGN 的实质偏差（已评估为可接受）

1. **持久化粒度**：未建立 `PaperRecord/PaperVersion/DocumentRef/Evidence/Claim/FactAssessment` 独立表；已核查结果以 JSON 存在 `items.result`，历史/快照从 items 派生。Step 1/2 增加 `item_reading` 与 `run_matrix` 副表（含 `question_key` 与去规范化字段），但事实、阅读卡和矩阵内容仍以版本化 JSON 存储。事实复用按 `(version, revision, mode, paper_metadata, model_name)`，而非 DESIGN 的 `fact_key` 配置哈希。影响：无法做跨 revision/跨 RQ 细粒度复用；P0 不要求，且当前避免重复分析的主要场景（同配置重跑）已覆盖。
2. **LangGraph 范围**：比较与比较核查在事实图之外串行调用，而非 DESIGN 的六节点图。事实阶段仍有图内循环与控制器路由；比较阶段无回退事实路径，符合 DESIGN 的阶段隔离意图。Step 2 的矩阵组装是确定性的，模型综合/独立核查按 RQ 在图外串行执行，不改变单篇事实图。
3. **排除规则语义**：内部约定 `X` 规则 `violated` = 命中排除（与 DESIGN 的 `satisfied`=命中相反），提示词、校验与裁决一致，外部只需按裁决结果理解。
4. **检索**：固定 2400 字符页块 + 2160 步长，FTS5 OR 词项，top_k=5；无章节识别/同义词扩展。证据 quote 取句界窗口（约 200–1000 字符），偏移与哈希精确。
5. **运行状态命名**：使用 `running/completed/partial/error/cancelled/interrupted`，与 DESIGN 的 `active/succeeded/failed` 不同；接口和页面一致。
6. **定时器**：进程内 5 秒轮询；重启后重置计时。单机单用户假设不变。
7. **简报产物**：`brief()` 在请求时从已提交 items 与 `run_matrix` 确定性生成 Markdown，不单独持久化 `Artifact` 或运行 `validate_report`；只读已核查条目与已保存矩阵，生成过程不调用模型。失败重跑会重新组装，不做历史简报覆盖。

## 3. 环境与复现

```powershell
uv sync --locked
copy .env.example .env   # 填 DEEPSEEK_API_KEY 或通用 OpenAI 兼容端点
uv run --locked paperwatch      # http://127.0.0.1:8000
uv run --locked pytest -q
```

- 模型：默认 `deepseek-flash`（`DEEPSEEK_API_KEY`，官方端点校验）；或 `PAPERWATCH_MODEL_URL/MODEL/API_KEY/INPUT_USD_PER_MTOK/OUTPUT_USD_PER_MTOK`。价格未知时网关拒绝付费请求。
- 来源：仅 `export.arxiv.org`/`arxiv.org`；DNS 解析到非公网地址会在建连前拒绝。当前网络下两者均可达。
- 本地固定候选：`PAPERWATCH_FIXTURE_DIR=data` 时使用 `papers.json` 与同名 PDF；否则从 arXiv 获取指定版本。
- `data/` 与 `traces/` 之外的密钥不入库；`data/` 已被 gitignore（PDF 不随仓库分发）。

### 验证命令

```powershell
# 真实模型 + 本地官方 PDF，摘要组/全文组各一轮
$env:PAPERWATCH_FIXTURE_DIR="data"
uv run --locked python -m paperwatch.evaluate --db data/dev-v3.sqlite3 pair fixtures/prm-smoke-topic.json

# 查看简报 / 指标 / 轨迹
uv run --locked python -m paperwatch.evaluate --db data/dev-v3.sqlite3 brief <RUN_ID>
uv run --locked python -m paperwatch.evaluate --db data/dev-v3.sqlite3 score <RUN_ID> LABELS.json
uv run --locked python -m paperwatch.evaluate --db data/dev-v3.sqlite3 trace <RUN_ID>

# Phase 0 验收基线（详见 fixtures/acceptance/README.md）
uv run --locked python -m paperwatch.evaluate --db data/phase0/acceptance.sqlite3 rerun <TOPIC> <VERSION> --times 2 --fresh
uv run --locked python -m paperwatch.evaluate freeze --db-root data/phase0 --selection fixtures/acceptance/selection.json --out fixtures/acceptance/cases.json
uv run --locked python -m paperwatch.evaluate snapshot --cases fixtures/acceptance/cases.json --db-root data/phase0 --out fixtures/acceptance/snapshots/2026-11-29.json
uv run --locked python -m paperwatch.evaluate baseline --cases fixtures/acceptance/cases.json --labels fixtures/acceptance/labels.json --snapshot fixtures/acceptance/snapshots/2026-11-29.json --out fixtures/acceptance/report-2026-11-29.json
uv run --locked python -m paperwatch.evaluate --db data/phase0/acceptance.sqlite3 responses <RUN> --status malformed --raw
```

Phase 1 证据契约复测：

```powershell
uv run --locked python -m paperwatch.evaluate --db data/phase1/acceptance.sqlite3 apply-scopes --scopes fixtures/acceptance/phase1/scopes.json
uv run --locked python -m paperwatch.evaluate --db data/phase1/acceptance.sqlite3 rerun <TOPIC> <VERSION> --times 1 --fresh
$env:PAPERWATCH_FIXTURE_DIR="data"
uv run --locked python -m paperwatch.evaluate --db data/phase1/fixture.sqlite3 rerun <TOPIC> <VERSION> --times 1 --fresh --fixture
uv run --locked python -m paperwatch.evaluate diff --before fixtures/acceptance/report-2026-11-29.json --after fixtures/acceptance/phase1/report.json --out fixtures/acceptance/phase1/diff.json
```

Phase 2 记忆完整性审计：

```powershell
uv run --locked python -m paperwatch.evaluate --db data/phase1/acceptance.sqlite3 memory --out data/phase2/memory-audit.json
uv run --locked python -m paperwatch.evaluate --db data/phase1/acceptance.sqlite3 reclassify-corrections --labels fixtures/acceptance/labels.json --out data/phase2/reclassify.json
uv run --locked python -m paperwatch.evaluate --db data/phase2/acceptance.sqlite3 live --topic <TOPIC> --times 1
```

Phase 3 可靠性与费用：

```powershell
# 离线重放已存原始响应（只读；报告修复率与投影 schema 重试率）
uv run --locked python -m paperwatch.evaluate --db data/phase1/acceptance.sqlite3 repair --out fixtures/acceptance/phase3/repair-replay.json

# schema / transport / PDF / 记账健康度
uv run --locked python -m paperwatch.evaluate --db data/phase3/acceptance.sqlite3 reliability --out fixtures/acceptance/phase3/reliability.json

# 14 页 PDF 连续 5 次（真实模型；写 phase3 副本）
uv run --locked python -m paperwatch.evaluate --db data/phase3/acceptance.sqlite3 document --topic <TOPIC> --pdf data/2512.14166v3.pdf --times 5 --budget 0.03 --out data/phase3/document-runs.json
```

## 4. 本轮新增与修复（2026-11-28）

- **历史库取最新核查**：同一论文版本仅取最近一次 `verified` 结果；新核查不再支持某 RQ 时停用旧关联，避免旧事实累积。
- **事实修复加深**：一次初始检索 + 至多 2 次修复检索（共享一轮修复额度），便于在首次检索未命中时补查方法/实验节。
- **比较稳健性**：比较核查返回 ID 不齐时重问一次；比较全部被否时用更聚焦的提示重提案并重新独立核查；差异通过但建议全部被否时再独立重核一次；新增 `comparison_status`、`comparison_draft`、`comparison_verdicts` 审计事件。
- **核查一致性**：规则/RQ 为肯定结论却未引用 supported claim 时，重新核查一次，而不是静默降级。核查提示收紧为“满足/支持必须由被引事实明确陈述配置条件，训练时/事后评分不满足推理时选择”。
- **证据窗口**：检索命中的证据 quote 从整块 2400 字符改为句界窗口，并修复页块边界切断单词的问题。
- **默认额度**：`max_seconds` 1800、`max_requests` 60、`max_http` 40、`max_deep` 3，减少真实运行因 300 秒/40 请求被大量延期。
- **事实复用**：同 revision 复用还要求上次运行的模型名一致。
- **历史/复核**：人工 `exclude` 与 `history_exclusions` 按 arXiv 论文 ID（跨版本）生效；历史只取每篇最新成功核查。
- **简报**：按 RQ 分组、种子单列、推荐/待复核计数、关联判断、决定性条件/排除规则状态、成本/耗时/覆盖、双侧引文、附录（查询、独有发现、未处理、复核、停止）。
- **文献库 API/UI**：`decision`、`priority`、`include_excluded` 过滤；返回 `review_status/note` 与比较引用的历史事实；界面增加过滤控件并在复核后刷新。
- **Schema 容错**：允许设计中的 `reason` 可选字段；`schema_rejected` 事件记录出错字段路径；格式重试提示改为“保留必需条目、只缩短文本”。模型 429/5xx/传输超时进行一次独立重试（计入请求与费用），不重试鉴权或预算拒绝。
- **重启对账**：启动时把遗留 `running` run 标 `interrupted`；`started` 请求改 `remote_status_unknown` 并按预留上界结算；`active` 条目改 `deferred`；写 `startup_reconcile` 事件。配置版本本就在 `revisions`、冻结快照在 `runs.snapshot`、候选终态在 `items`、阶段与结果在 `events`，无需另建图状态。
- **调度持久化**：新增 `schedule(topic, revision, next_due)`；首次或配置 revision 变化时建立下次时间，周期触发前推进；重启后按持久化时间判断，错过的一次立即触发，不重置整个周期。
- **在途候选**：初筛前写 `items(status='active')`，终态覆盖；取消、异常或进程重启时由 `finally`/`reconcile` 标 `deferred`，下一轮 live 通过既有 deferred 恢复逻辑重纳。未结算请求保留独立状态并按预留结算，不静默重发同一请求。
- **范围判断**：不在 P0 做同 run 图状态恢复或“下一步动作”持久化。`DESIGN.md` 将其列为 P1，并明确重启不恢复图位置；当前业务续跑由 deferred、来源水位、冻结快照、配置 revision 与事实复用承担。同 run 恢复若要做，需另设节点边界快照与幂等提交，风险与工期都不属于赛事 P0。
- **阅读卡片（Step 1）**：`Proposal.reading` 在 `triage`（摘要级）与 `analyze`（全文级）中产出 method/contribution/baseline/metric/limitation；字段引用 claim 下标，`decide` 按核查结果标 `verified/unsupported/uncited`，摘要级统一 `abstract_only` 且不挂证据，越界下标降级而不让整篇失败。全文抓取后 `evidence.sections()` 做一次本地章节检索（`card_retrieval` 事件，5 条固定查询、截断 8 条，不增模型请求/HTTP）。结果写入 `items.result.reading`，并按 `(run,version)` 镜像到 `item_reading`（schema v2，含 `question_key` 与去规范化字段）；简报与文献库渲染卡片，库自由文本搜索覆盖卡片字段。被初筛后因额度延期的候选也会保存摘要卡。
- **横向比较矩阵（Step 2）**：`matrix.py` 从本轮与同调查历史全文卡确定性拼出 7 列表格（论文/角色/结论/方法/基线/指标/局限）；历史行按最近运行取至多 4 个 `paper_key`，当前卡优先并应用 reviews/`history_exclusions`。每 RQ 一次模型草案 + 一次独立核查，产出阅读顺序、跨论文差异、阅读建议与 RQ 边界；全局覆盖/证据/可比性/不确定性边界由程序生成。结果写入 `run_matrix`（schema v3，`question_key` 可跨运行查询）；矩阵非致命，超预算/接口失败保留确定性表。摘要卡单独成全局"仅摘要"带，不参与单元格比较。简报渲染 Markdown 表，前端支持表格解析与横向滚动；`GET /api/runs/{id}/matrix` 返回 JSON。
- **缺口驱动规划与反馈回流（Step 4）**：新增 `planner.py`；live 每轮最多 3 次规划模型调用（start/after_screen/after_deep），输出扩展查询、RQ 深读 focus、缺口 probes 与 stop。planner 只影响查询选择与深读顺序；准入条件、最终裁决、引用核查、来源授权与预算仍由程序控制。`discovery.discover(..., planner)` 在固定查询后按计划执行扩展；新增 `run_queries` 支持第二波扩展（不写 watermark、跨波去重）。深读按预期增益/成本排序（focus/probe/coverage/aging/低收益查询惩罚）；probes 在 triage 未给出检索词时注入 `proposal.search`，深读后发 `gap_status`。`storage` v5 新增 `run_plan` 与 `run_query_yield`（每 run 原始行、读取时聚合；主来源归因、unique/初筛/深读/推荐）；planner 上下文读取最新矩阵边界、未解问题、reviews、查询收益与 backlog。终止新增 `gap_resolved`（仅队列 eligible==0）与 `coverage_sufficient`。简报新增“调查路径”（仅有 plan 时）；API `GET /api/runs/{id}/plan`、`evaluate plan|paths`。`max_candidates`/`max_deep` 改为每波上限（每轮最多 2 波，仅 planner 返回 continue 时进入第二波）；`max_requests`/`max_cost`/`cycle_cost`/时间仍是硬约束。
- **Research State、跨轮任务与认识修正（Step 5）**：`storage` v6 新增 `research_state`（按 run 追加、每 RQ 一行）、`open_questions`、`tasks`、`notes`、`corrections`、`stage_checkpoint`。live 每轮末：`record_corrections` 以冻结快照/同 `paper_key` 旧结果为基线差分 decision/relevance/rule/card/gap，并记录模型声明的 `supersedes`（仅限提示中提供的旧事实 ID，且新事实已核查）；`build_state` 生成确定性覆盖/未解问题/变化，另做 1 次模型总结（失败回退确定性状态，不改变终止理由）；未解问题按 RQ 的要求/RQ 裁决归属，模型只能解决已有问题原文。任务由 planner 的 `tasks`、未执行的第二波扩展查询与确定性兜底（未解问题）产生；run 开始加载 pending，`read` 优先准入、`expand` 经 `run_queries` 执行、`verify` 并入 probes；未完成任务回队列并计尝试（3 次或 14 天丢弃）。`investigate` 增加 analyze/verify 检查点（内容哈希、24h、修正失效；不缓存 PDF 页）与 `prior_facts`。`Gateway` 为 after_deep 规划与状态总结预留 3 次请求（`final_reserve`，含 after_deep 一次重试），避免收尾阶段被常规请求耗尽。简报新增“研究状态/本轮修正/待办任务”（按存在性 gated）；API `/api/topics/{id}/state`、`/tasks`、`/api/runs/{id}/corrections`；`evaluate state|timeline`。
- **持久候选队列与周期预算（Step 3）**：`storage` v4 新增 `backlog`（按 `topic+question_key+paper_key`；状态机 new→queued→active→done/rejected/aged；失败指数退避、最多 3 次；首见 14 天老化）与 `cycles`（一次调查的多轮排空窗口；预算来自可选 `Topic.cycle_cost`，花费一律从 `requests` 派生）。旧库从最新 `items(deferred)` 迁移，`items(deferred)` 仍作为运行级记录，简报与库行为不变。`application.run` 在 live 模式改为从队列准入，并复刻原初筛顺序（扩展席最多 2 → pending 补位 → 其余按更新时间）；成功 settle `done`、容量/额度延期回队列（不消耗尝试）、真实错误退避、取消/崩溃释放 active；每轮写 `run_terminated` 事件（drained/budget/capacity/low_yield/completed/cancelled/error，附队列计数与 cycle 花费）。`tools.Gateway` 增加周期预算检查与 `limit_reason`。新增 `GET /api/topics/{id}/backlog`，扩展 `GET /api/topics/{id}/estimate`（`unit/average_run_cost/remaining_cost/estimated_rounds/estimated_cycles`），新增 `GET /api/topics/{id}/digest` 与 `evaluate digest`；人工 `exclude/restore` 同步队列状态，open cycle 中的 run 拒绝删除。
- **评估前移（Step 2）**：`evaluate.metrics` 增加稳定键 `key_facts`（`version:ordinal`，仅 `decision_basis` 事实）、`matrix_deltas/advice/boundaries`、`reader_agreement` 与 `reader_skips`；新增 `evaluate matrix RUN`、`evaluate labels RUN`（输出带实际 ID 的标签骨架）以及 `READER_PROTOCOL.md`。
- **回归**：`pytest -q` 154 项通过；新增测试覆盖历史最新核查、跨版本排除、两次修复、无引用肯定裁决重核、比较简化/建议重核、传输重试、重启对账、调度跨重启与到期判断、库过滤、简报分组、句界证据、旧式查询 RQ 归属，以及阅读卡片的模型/解析/章节检索/迁移/简报/库渲染；新增矩阵 schema/组装/历史/综合/核查/重试/预算/应用/简报/API/评估测试；新增 Step 3 的 backlog 状态机/迁移/退避/老化/准入顺序/周期花费/终止理由/估算/digest/删除守卫测试；新增 Step 4 的 planner schema/上下文/查询校验/降权/回退/排序/多波编排/缺口终止/查询收益/路径 API/简报测试，并用 `tests/conftest.py` 的 autouse stub 保持既有 live 测试单波确定性；新增 Step 5 的 state/open_questions/tasks/corrections/checkpoint/timeline/简报/API/评审测试。

## 5. 已知问题与下一步优先级

1. **模型输出波动**（最高优先）：同一 AlphaMath 条目在不同运行中出现 `include`/`review`；同一条比较的建议可能一次被拒、一次通过。已加入重核、简化重提案与建议重核，最终代码的 2 次全文配对均保留 1 条建议；仍需更多真实运行统计。收紧核查后，RoboEvo 由 `include/high` 改为 `review`（显式 retry 与独立重放均一致），ReTRACE 保持 `include`。
2. **真实评估与留出集**：已完成真实 live 闭环（107 候选、8 初筛 + 1 种子、3 篇深度全文、2 篇推荐、2 条双侧差异、99 延期、$0.0305，轨迹 `traces/live-2026-11-28.jsonl`）。留出集最终代码复测（5 篇 + 种子）摘要/全文组均为 3 推荐、2 待复核，按 provisional 标签 Precision/Recall 3/3；全文组保留 3 条双侧差异与 3 条建议（$0.0294），摘要组 $0.0062。轨迹 `traces/holdout-2026-11-28-*.jsonl`。Step 2 横向矩阵 holdout 已跑：摘要组 10 次请求 / $0.0078057，全文组 27 次请求 / $0.0445266（4 行矩阵、3 差异、2 建议、3 条 RQ 边界 + 4 条全局边界），轨迹 `traces/holdout-matrix-2026-11-28.jsonl`。下一步是按原文完成人工确认标签。
3. **人工标注**：`fixtures/prm-holdout-labels.provisional.json` 仍是初判标签；已按 `READER_PROTOCOL.md` 生成 AI 第一遍标签 `data/step2-holdout-labels.ai-first-pass.json`（key_facts 14/14、矩阵差异/建议/边界全通过、读者决策一致 3/5、可跳过 3/5），但需要至少一人按原文独立确认关键事实、矩阵建议与读者决策分歧（2312、2501 系统 review vs 读者 skip）。
4. **Trap Pack / 演示**：官方 Trap Pack 未取得；停止演示与审计事件已具备，需录屏并区分 fixture/live。
5. **辅助机制**：跨运行事实缓存、章节/同义词检索、结构化表格解析、历史失效传播均属 P1，非当前重点。
6. **UI**：监控页仍以事件 JSON 为主；配置高级编辑为原始 JSON。若时间允许，可增加“查询扩展理由/缺口/修复”折叠视图，但不影响闭环。
7. **扩展噪声**：本次 live 的宽泛召回查询带来 96 个扩展独有候选，初筛仅处理 8 篇，99 篇延期。需要按参考集评估扩展增量收益，必要时收紧扩展提示或初筛额度。
8. **同 run 续跑（P1）**：当前只保证业务续跑与审计：重启后 run 标 interrupted，在途条目标 deferred，请求标远端未知并按预留结算，下一轮重新准入；不保证从同一 run 的中断节点继续，也不持久化 LangGraph 的下一步动作。若后续要做，需在节点边界保存可幂等的单篇状态并明确重复调用与费用策略。
9. **队列与周期（Step 3）边界**：backlog 只在 `live` 模式生效（fixture/retry/draft 不建队列、不建周期）；`estimated_rounds` 是按最近 5 轮阶段均价的启发式估算，不用于硬性拒绝；`cycle_cost` 只限制模型请求费用，不限制 HTTP/请求数；`low_yield` 只描述本轮边际收益，不提前中断；"缺口已解"留给 Step 4 planner。open cycle 中的 run 拒绝删除（409），删除其它 run 会相应减少派生周期花费。
10. **规划与波次（Step 4）边界**：planner 只影响查询选择与深读顺序，不改变准入、裁决或引用核查；每轮最多 3 次规划阶段（模型格式/传输重试另计），规划不可用时不回退旧 expand；`max_candidates`/`max_deep` 为每波上限（最多 2 波，仅 planner 返回 continue 时进入第二波）；`gap_resolved` 仅在队列无 eligible 时报告；查询收益按主来源归因，后续 run 的深读不回溯到发现 run；低收益降权只影响排序与提示，不硬拒查询。
11. **状态与任务（Step 5）边界**：state 每轮 1 次模型总结（重试另计），失败只保存确定性状态；`resolved_questions` 必须匹配已有问题，模型不能发明问题或事实；任务只影响顺序/probes，不改变准入与裁决；检查点仅用于中断续跑（24h、修正失效、不缓存页面），不作为跨轮事实缓存；RQ 变更产生新 `question_key`，旧 state/tasks 隔离。

## 6. 交接提示

- 修改 `research.py` 的路由/额度时，同时检查 `tests/test_pipeline.py` 中两个修复与核查重试用例。
- 修改 `items.result` 结构时，同步更新 `decide`、`brief`、`web.library`、`evaluate.metrics` 与 `storage.history`。
- 真实运行会消耗 DeepSeek 额度；优先使用 `fixtures/prm-smoke-topic.json`（1 候选 + 1 种子）做回归，再跑 holdout/live。
- `runs.snapshot` 是冻结历史；不要用运行结束后的 `store.history` 重建该字段。
