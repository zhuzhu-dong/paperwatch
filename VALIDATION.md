# PaperWatch 验证记录

## 2026-11-29 Phase 3 可靠性与费用

本轮只修模型调用的可靠性、PDF 部分结果与记账可见性；不改 Phase 1 证据契约、Phase 2 记忆语义，也不做安静轮/expansion/探索 UX。

- **确定性修复**：新增 `repair.py`；在校验前修复代码围栏、重复/缺失/尾逗号、多余右括号、游离引号/token、extra data，删除 schema 未定义字段，按 `max_length` 截断超长文本/列表；不做类型强制或枚举猜测。修复成功仍保存原始 raw，并写 `schema_repaired` 事件。
- **字段级重试**：修复后仍失败且错误集中在 ≤2 个顶层字段时，只重问这些字段并用缩小 schema 合并；一次重试预算与 transport 共享；根级/多字段错误回退整包重试。
- **transport**：细分 connect/read/write 超时；`Transient` 重试前短抖动退避（最多一次），事件记录 `error_class` 与 `delay_ms`。
- **PDF**：`pdf_worker` v2 逐页容错，单页失败/文本上限不再整体失败；`extract_pages` 返回带 `failed`/`text_capped` 的 `PageSet`。上传 PDF 保存页行数（schema v11 `document_pages`），`document_analysis` 按 ≤4 页/≤12KB 分块、全局行号引用、合并去重并记录 `coverage`/`scope`；部分块失败仍交付已成功块。
- **记账**：`requests.usage` 标注 `basis=actual/estimated/remote_unknown`；`Store.accounting` 与 `/api/runs/{id}`、brief、digest 展示 reserved/charged/actual/estimated/unused；未知失败仍按预留上界保守结算。重启对账写入 `remote_unknown`。
- **离线重放（Phase 1 库，只读）**：117 条原始响应，16 条 malformed；**13 条被确定性修复并直接通过 schema**，3 条仍需重试（1 条可字段重试、2 条结构有歧义）。投影 schema 重试率 **13.68% → 2.56%**。
- **小主题 live（S2，20 请求）**：$0.0306；`schema_repaired` 3 次（未多花请求），`schema_rejected` 1 次 → `field_retry` 1 次，**整包 schema 重试 0**；含字段重试的 schema 重试率 1/20 = **5.0%**。
- **14 页 PDF 连续 5 次**：全部 `completed`；每次 5 块、覆盖第 1–14 页、无失败块；合计 25 请求 / **$0.0442**。修复前的一次运行因 `merge_fields` 把 Pydantic 对象直接塞进 `json.dumps` 触发 TypeError，已修复并加 `test_field_retry_merges_model_lists`。
- **代码审查修复**：legacy 行分块达到 `DOC_CHUNK_LIMIT` 后不再追加；`guard()` 的 deadline `Limit` 只中断后续块并保留部分结果；text-capped 页不再计入 `parse_pdf.coverage.pages_ok`。
- **报告**：[RELIABILITY 说明](fixtures/acceptance/phase3/RELIABILITY.md) · [离线重放](fixtures/acceptance/phase3/repair-replay.json) · [可靠性快照](fixtures/acceptance/phase3/reliability.json) · [5 次 PDF](fixtures/acceptance/phase3/document-runs.json) · [live 抽样](fixtures/acceptance/phase3/live-round.json)。
- **回归**：`pytest -q` **254 项可运行测试通过**（252 项不含 `test_documents.py`，另 2 项该文件的非超长参数用例；4 个超长参数用例受 Windows `PYTEST_CURRENT_TEST` 32767 字符限制）。研究片段检索、Phase 1 决策与 Phase 2 记忆测试均未回退。

## 2026-11-29 Phase 2 记忆完整性

本轮只修记忆层：解决证据、修正分类、证据集哈希、latest+deepest 选择；不改 Phase 1 证据契约、可靠性/PDF、安静轮/expansion 或探索 UX。

- **解决溯源**：`StateRq.resolved_fact_ids`；`build_state_impl` 只接受 `prior_state.open_questions` 中、且引用本 run 该 RQ supported facts、且 coverage > 0 的 resolution；`resolve_question` 写入 evidence JSON；否则 `state_rejected`（not_in_prior_state / no_resolution_evidence / invalid_fact / zero_coverage / not_open）。
- **修正分类**：`memory.py` 的 `evidence_key` + `candidates`；genuine 仅 decision/priority/relevance/rule/fact 且有新证据；card/gap 只记 `wording`/`drift`；同证据结构变化和深度回退记 `drift`；brief 分为“认识变化/措辞更新/重分析漂移”。
- **最新且最深**：storage 统一 selector，同版本 depth 优先、跨 paper_key `depth → 最新版本 → 最新 run`；library/matrix/history/prior/reuse/meetings 使用；corrections 对深度回退跳过 genuine。
- **离线审计（Phase 1 库）**：memory audit 检出 1 条无证据 resolved（`670960fe` rq3）与 4 个 depth regression；reclassify 得到 `wording` 7 / `drift` 10，human labels 保留不改。
- **定向两轮 live**：S2 工具使用主题，`max_requests=12`、`max_cost=0.05`；两轮 11+11 请求、$0.01696 + $0.01433；resolved 0、第一轮 8 条全部 `wording`、第二轮无新增；IntentMiner 的 library/prior 仍选 fulltext（不被后来 abstract 覆盖）。
- **报告**：[MEMORY.md](fixtures/acceptance/phase2/MEMORY.md)。
- **回归**：`pytest -q` 225 项通过（另有 4 个超长参数用例受 Windows `PYTEST_CURRENT_TEST` 32767 字符限制，无法在本机运行）。

## 2026-11-29 Phase 1 证据契约 v2

本轮在 Phase 0 冻结标签上做同标签复测；只改证据契约，不改记忆/修正语义、可靠性/PDF、安静轮/expansion 或探索 UX。

- **契约**：`Topic.scope_contracts`（按 rq_id 的 central_concept / allowed_adjacent / excluded_families / central_rules）；`Verification.scope`（core/adjacent/unrelated/insufficient）与 `counter`（反证）；`contract.py` 做 scope_key、excluded-family 短语 cap、central rule 审计和确定性决策。`decision` 保留最终动作，新增 `relatedness`/`gate_status`/`recommendation{action,depth,abstract_only,basis}`。
- **兼容**：scope 不进入 `question_key`；旧 topic/旧结果仍可见。只有配置了 ScopeContract 的 RQ 走新逻辑；PRM fixture/holdout 保持 legacy 路径。
- **复测**：S1/S2/S3 的 13 个开发 case（18 个 run）用新 scope 重跑；fixture/holdout 的 PRM 主题不加 scope，其中 AlphaMath fulltext、MASPRM、Tree of Thoughts 用新代码重跑，其余保留 Phase 0 结果作 no-regression。21 个 run / 79 次请求 / **$0.1230**。
- **主要指标（Phase 0 → Phase 1）**：include 严格精确率 **7/13 = 53.8% → 8/8 = 100%**；硬条件假阳性 **3/13 = 23.1% → 0/10 = 0%**；推荐一致率 **11/20 = 55.0% → 19/22 = 86.4%**；同输入重跑 decision **2/4 → 4/4**；include 召回率 8/9（唯一 miss 是 `s2-looking-not-picking` 的 abstract-only review，不是误报）；new FP 0、regressed TP 0；relatedness core/非-core 13/13，精确文字 6/13（adjacent 与 unrelated 措辞差异）。
- **修复的误报**：ResKV、LoomKV、IntentMiner（fulltext + abstract）、LUDIUS、“Fixed or Deleted?” 全部不再 include；ResKV R1.2 降为 unknown，LoomKV/Fixed R1.2 为 violated。
- **报告**：[DIFF.md](fixtures/acceptance/phase1/DIFF.md) · [Phase 1 复现](fixtures/acceptance/phase1/README.md) · [Phase 1 指标](fixtures/acceptance/phase1/report.json)。
- **已知限制**：SparDA 前两次因模型 JSON 格式失败（`json_invalid` / `supersedes` 位置错误），第三次成功；Phase 3 的 schema/可靠性工作仍需处理。22 个案例不构成统计显著结论。
- **回归**：`pytest -q` 207 项通过（另有 4 个超长参数用例受 Windows `PYTEST_CURRENT_TEST` 32767 字符限制，无法在本机运行）。

## 2026-11-29 Phase 0 验收基线

本轮只做观测与测量，不改提示词、`decide()`、修正语义、planner、`expansion`、深度优先级或 UI。

- **案例**：冻结 22 个案例 / 30 条运行观测，来自 acceptance、fixture、holdout 三个验收库；含 4 篇已知误报（LoomKV、IntentMiner、LUDIUS、“Fixed or Deleted?”）与新增 AI 首标误报候选 ResKV。
- **定向补跑**：8 次 fresh retry，56 次请求，7 次非 ok，**$0.1084**；每次补跑前删除目标版本 `stage_checkpoint`，原始验收库未修改。
- **三类标签**：relatedness（core/adjacent/unrelated）、硬条件（R*/X* 分开语义）、推荐（include/review/skip）分别标注；17 条模型修正逐条标 genuine/wording/false。标签由 Claude 初标、用户整体确认。
- **主要指标**：include 严格精确率 **7/13 = 53.8%**；仅 relatedness 精确率 7/13；召回率 7/7（2 个系统 error、无 decision 的案例不计入）；硬条件假阳性 **3/13 = 23.1%**（ResKV R1.2、LoomKV R1.2、Fixed R1.2）；推荐一致率 11/20（2 个系统无 decision 的案例不计入）；同输入重跑 decision 2/4、gate 12/13、depth 4/4；修正 genuine 2 / wording 14 / false 1；安静轮 2 轮 / 28 请求 / $0.0536 / 17 条修正；全文→摘要回退 1（IntentMiner 2512.14166v3，后续 fresh retry 已恢复 fulltext）。
- **埋点**：schema v10 新增 `model_responses`（原始响应、失败分类、截断标记）；`parse_pdf` 增加 ok/error/cancelled、页数、字节、SHA-256、耗时；`run_posture` 记录 fresh/new_base/new_expanded/task_read；`evaluate` 新增 `freeze/snapshot/baseline/rerun/responses`。
- **报告**：[BASELINE.md](fixtures/acceptance/BASELINE.md) · [协议与复现](fixtures/acceptance/README.md) · [机器可读指标](fixtures/acceptance/report-2026-11-29.json)。
- **回归**：`pytest -q` 187 项通过（另有 4 个超长参数用例受 Windows `PYTEST_CURRENT_TEST` 32767 字符限制，无法在本机运行）。

## 2026-11-28 接手后的复测与修复

本节记录当前代码的真实结果，运行数据库位于已忽略的 `data/`，事件轨迹已导出到 `traces/`。模型为官方 `deepseek-flash`，论文 PDF 为 arXiv 官方版本。

### 真实 live 闭环

- 运行 `b66562ce8b5d45cb8229c9d49e017e6e`，2026-11-28 20:12:51–20:14:41，`partial`。固定 2 条查询均完成七天窗口，生成 2 条扩展查询；固定候选 11 篇，扩展独有候选 96 篇。
- 初筛 8 篇加 1 篇种子；3 篇进入深度全文调查，实际下载并解析 3 篇候选 PDF。9 条完成核查：2 篇 `include/high`、6 篇 `review`，种子 `Let's Verify Step by Step` 为 `include/high`；其余 99 个候选按初筛额度标 `deferred`。33 次模型请求，记账 0.0304905 美元。
- 两篇 `include` 均得到 1 条通过独立比较核查的双侧差异；其中一篇保留 1 条阅读建议。另 2 条候选基线建议被比较核查判为 `insufficient`，按规则丢弃，未强行发布。6 篇 `review` 的待确认问题包括“评分是否在推理时参与选择”“是否仅用于训练/事后评分”。
- 证据与覆盖：[live 轨迹](traces/live-2026-11-28.jsonl)。该轮运行在收紧核查提示之前完成；其中 RoboEvo 的 `include` 经复核属于过宽判断，见下节。

### 核查与比较稳定性修复

- 同一输入的一次全文运行把 5 条已 supported 的事实所对应的规则/RQ 结论降级为 unknown/insufficient（规则判为满足但未引用 supported claim），使 AlphaMath 变为 `review`。单独重放同一输入 2/2 得到 satisfied/supported。已加入“肯定结论但无 supported 引用 → 重核一次”，不再静默降级。
- 对 RoboEvo 用收紧后的核查提示重放 2/2：R1.1 为 `unknown`、RQ 相关性为 `insufficient`（“failure-guided search 与训练偏好蒸馏，未说明过程评分在推理时选择动作”）；ReTRACE 在同一提示下 2/2 仍为 satisfied/supported。说明“满足必须由被引事实明确陈述配置条件，训练时/事后评分不满足推理时选择”这一约束提高了精度而未伤害真实相关项。
- 随后在同一课题对 RoboEvo 执行显式 `retry`（运行 `965fbed8ad8c4fc789f61c6a03bca078`）：下载官方 PDF、检索推理时选择证据、独立核查后由 `include/high` 改为 `review`，R1.1 为 `unknown`，待确认问题明确列出“评分是否只在训练或事后整固中使用”。3 次请求，0.00313 美元。[重试轨迹](traces/retry-2026-11-28.jsonl)。
- 比较核查新增三类有限重试：暴露项 ID 不齐时重问一次；差异全部被否时用更聚焦的提示重提案并重新独立核查；差异通过但建议全部被否时重核一次。对 ReTRACE 与历史 MASPRM/Let's Verify 的真实比较，首次建议被拒，重核后两条建议（候选基线与阅读）均判 supported；严格条件仍在。
- 最终代码的配对复测（`fixtures/prm-smoke-topic.json`，真实模型 + 本地官方 PDF）：全文组 2/2 为 AlphaMath `include/high`、1 条通过核查的双侧差异、1 条候选基线建议；摘要组 2/2 为 `review`。轨迹：[全文组](traces/pair-2026-11-28-complete.jsonl)、[摘要组](traces/pair-2026-11-28-abstract.jsonl)。
- 留出集复测（`fixtures/prm-holdout-topic.json`，5 篇官方版本 + MASPRM 种子）：摘要组与全文组均为 3 篇 `include/high`、2 篇 `review`；按 provisional 标签的推荐 Precision/Recall 均为 3/3。全文组 3 篇推荐各得到 1 条通过核查的双侧差异，共保留 3 条建议；摘要组无全文调查与比较。摘要组 10 次请求 / 0.0061770 美元，全文组 29 次请求 / 0.0293571 美元（其中 2 次为格式拒绝后的重试，业务条目均为 verified）。摘要组与全文组推荐相同，全文组增加的是可回查的原文证据、双侧差异和条件性建议。[留出摘要轨迹](traces/holdout-2026-11-28-abstract.jsonl) · [留出全文轨迹](traces/holdout-2026-11-28-complete.jsonl)。标签仍为初判，事实、差异和建议尚无人工评分。
- 此前 3 次配对中全文组也均为 `include/high` 且各有 1 条差异，但候选基线建议只保留 1/3，促使了上述比较核查修复。
- 回归测试 100 项通过，新增覆盖：历史取最新核查、跨版本人工排除、两次修复检索、无引用肯定裁决重核、比较简化重提案、建议重核、模型传输错误重试、重启对账与未结算请求结算、调度时间跨重启与到期判断、文献库过滤与排除、简报分组与计数、证据句界窗口、旧式查询的 RQ 归属，以及阅读卡片的模型/解析/章节检索/迁移/简报/库渲染；新增矩阵 schema/组装/历史/综合/核查/重试/预算/应用/简报/API/评估测试。

### 阅读卡片（Step 1）smoke

- 2026-11-28，`fixtures/prm-smoke-topic.json`，`PAPERWATCH_FIXTURE_DIR=data`（本地官方 PDF），真实 `deepseek-flash`，`pair` 写入 `data/card-smoke.sqlite3`。
- 摘要组运行 `58513bc35a2a44e498eb460a90708be2`：1 篇 AlphaMath 为 `verified`，卡片 `level=abstract`，方法/贡献有文字，基线/指标/局限显示"未提供"；2 次请求 / 0.0013938 美元。
- 全文组运行 `e97d5cdb79d1404fa466ad87aacf4adb`：种子 MASPRM 与 AlphaMath 均为 `verified`、`level=fulltext`；AlphaMath 卡片 5 个字段全部 `verified`，带 PDF 页链接（方法第 3/5 页、基线第 10 页、指标第 6/7 页、局限第 5 页）；9 次请求 / 0.0136623 美元。
- `card_retrieval` 每篇深读 1 次（全文组 2 次），`reading_card` 事件与 `item_reading` 镜像（Step 1 时 `user_version=2`；Step 2 迁移后为 3、`question_key` 非空）均生成；章节检索未增加模型请求或 HTTP，成本增量来自 analyze/verify 的额外证据片段。
- 简报统计按非种子发现计：全文 1 篇（卡片级已核实 1）、摘要级 0 篇；摘要组简报显示"摘要级"卡片且无页链接。

### 横向比较矩阵（Step 2）smoke

- 2026-11-28，`fixtures/prm-smoke-topic.json`，`PAPERWATCH_FIXTURE_DIR=data`（本地官方 PDF），真实 `deepseek-flash`，`pair` 写入 `data/step2-smoke.sqlite3`。
- 摘要组运行 `af812285de184844a76bee0ee49f4e63`：矩阵 `abstract_only`，1 条全局摘要带，无全文行；2 次请求 / 0.0014631 美元；简报无 `arxiv.org/pdf`。
- 全文组运行 `60a6caf499254c6988b7e2d13dbc7379`：矩阵 `complete`，2 行（AlphaMath 发现 + MASPRM 种子），综合 `verified`（1 条 judgment、1 条差异、1 条建议、2 条 RQ 边界 + 4 条全局边界）；11 次请求 / 0.0153213 美元。
- 同课题目再跑一次（先创建 `Application` 再插入运行，避免重启对账把新运行标为 interrupted）：`4bc89dbc2bd14e55b26a8fac23e77d1c`，复用 AlphaMath 卡片并纳入同调查历史 MASPRM 全文行；`matrix_status complete`，保留 judgment、建议与 2 条边界；7 次请求 / 0.0080004 美元。第一轮核查把差异/建议判为不充分，触发 `matrix_simplify_retry`；第二轮保留 judgment/建议。简报中的论文引用已清理为标题，无原始 `p/f` 短 ID。
- 历史行来自同 topic、同 `question_key` 的 `item_reading`，当前已生成阅读卡的 `paper_key` 优先；摘要带为全局，不参与单元格比较。矩阵综合每 RQ 至少 2 次请求（草案 + 独立核查），重试另计。

### 横向比较 holdout（AI 第一遍标签）

- 2026-11-28，`fixtures/prm-holdout-topic.json` + `fixtures/prm-holdout.json`（5 篇 + MASPRM 种子，本地官方 PDF），真实 `deepseek-flash`，`pair` 写入 `data/step2-holdout.sqlite3`。
- 摘要组 `65668b3e8c2d4d28a152d42f3b903d60`：5 篇均为摘要卡，矩阵 `abstract_only`，10 次请求 / 0.0078057 美元；简报仅摘要带，无 PDF 链接。
- 全文组 `cbe1c07924714d4dad06c80342671988`：5 篇全文（4 发现 + 种子）+ 1 篇摘要；矩阵 `complete`，4 行、3 条方法差异、2 条建议、3 条 RQ 边界 + 4 条全局边界；27 次请求 / 0.0445266 美元，0 错误。阅读顺序：Tree of Thoughts → ReST-MCTS* → Scaling Test-Time Compute → MASPRM。
- 按 `READER_PROTOCOL.md` 生成 `data/step2-holdout-labels.ai-first-pass.json`（AI 第一遍，逐条对照简报给出的 PDF 页；**不是独立人工真值**）：`key_facts` 14/14、矩阵差异 3/3、建议 2/2、边界 7/7；推荐 Precision/Recall 3/3；读者决策一致 3/5（0.6：2312 Math-Shepherd 与 2501 DeepSeek-R1 我判 `skip`，系统为 `review`），可跳过 3/5（0.6）。
- 浏览器手工检查：用 smoke/step2 DB 启动 `uv run --locked paperwatch`，选中带矩阵的运行并查看简报；桌面与 420px 移动端表格均在 `.table-wrap` 内横向滚动（scrollWidth 3379 > clientWidth 567/327），移动端 `body` 宽度等于 viewport（420），控制台无错误。检查中修复了长哈希/链接撑宽页面与 favicon 404。
- 轨迹：[holdout 矩阵轨迹](traces/holdout-matrix-2026-11-28.jsonl)。边界文案已按“本轮全文总数 / RQ 矩阵纳入数”归一化；合成内容未重跑。

### 候选队列与周期预算（Step 3）smoke

- 2026-11-28，`fixtures/prm-smoke-topic.json`（初始未设 `cycle_cost`），真实 `deepseek-flash` + 在线 arXiv，`data/step3-smoke-20261128000454.sqlite3`（已 gitignore）。连续三轮 live，共用同一 `backlog` 与同一个 open cycle。[Step 3 轨迹](traces/step3-smoke-2026-11-28.jsonl)
- 第 1 轮 `cc343b7d354f410bb5629eff53cc4ced`：`partial`，20 次请求 / 0.0300552 美元；初筛 8 篇、2 篇 verified（均 `review`）、30 篇延期进入队列；`run_terminated.reason=capacity`；队列 done 2 / queued 30；cycle 累计 0.0300552。
- 第 2 轮 `6b1598be8b684af8b560a029e6911d51`：`partial`，20 次请求 / 0.0282990 美元；8 篇初筛、4 篇 verified（1 `include` + 3 `review`，其中 2 篇复用第 1 轮），本轮新发现 46 篇进入队列；队列 done 3 / queued 76；cycle 累计 0.0583542，未新建 cycle。已 `done` 的论文没有重复进入初筛。
- 复盘发现并修复两处：(1) 请求/成本上限导致的停止原先记 `capacity`；新增 `reserve_gap` 后，`run_terminated` 用 `budget` + `detail=requests|cost|cycle|deadline` 区分预算类终止；(2) 运行中修改 `cycle_cost` 时旧 cycle 的预算不更新；现在 `open_cycle` 采纳最新授权值。
- 第 3 轮 `a779c022ca1343179e28713e5ee2982c`（`cycle_cost=0.10`）：`partial`，20 次请求；`run_terminated.reason=budget, detail=requests`；8 篇初筛、队列 done 5 / queued 74；open cycle 预算更新为 0.10，累计花费 0.0890328。
- `/estimate`（同一 DB、配置 `cycle_cost=0.10`）：阶段均价 triage 0.000899、deep 0.004367，平均每轮 0.0296776；剩余 74 篇估算 `remaining_cost=0.1877373`、`estimated_rounds=7`、`estimated_cycles=2`。轮数按最近 live 轮平均成本估算，周期数按周期预算估算，均为启发式，不用于硬拒绝。
- 队列在宽泛查询下会随发现量增长（每轮新候选多于 8 个初筛名额），但不会重复处理已 `done` 论文；容量/额度延期回到队列，真实错误按指数退避、3 次后 `aged`，首见 14 天后老化。真实运行尚未走到 `aged` 或 `drained`；周期预算的硬拦截目前由单测覆盖，真实 smoke 的停止原因仍是每轮请求上限。
- 回归：`uv run --locked pytest -q` = **119 passed**；新增队列状态机/迁移/周期花费/准入顺序/终止理由/估算/digest/API/删除守卫测试。内联 JS `node --check` 通过。

### 缺口驱动规划（Step 4）smoke

- 2026-11-28，真实 `deepseek-flash` + 在线 arXiv，`data/step4-smoke-20261128003113.sqlite3`；同一数据库里两个不同 RQ 的主题各跑一轮 live。[规划轨迹](traces/step4-smoke-2026-11-28.jsonl)
- smoke 主题 `9809824346714d47b6513a4a2e272f13`：`partial`，20 次请求 / 0.0244710 美元；初筛 8 篇、全文 2 篇（含种子），队列 done 1 / queued 10。规划：start 输出 1 条扩展查询（family `beam-selection`）、after_screen 输出 3 条 gap probes 与 8 条深读排序、after_deep 因请求上限不可用（`plan_unavailable`）；终止 `budget/requests`。
- holdout 主题 `06c69dccaf5a43d7ab6479bca26964f6`：`partial`，60 次请求 / 0.0934191 美元；初筛 12 篇、全文 8 篇（含种子），队列 done 10 / queued 2。规划：start 输出 2 条扩展查询（`value_guided_search`、`process_score_search`）、after_screen 输出 3 条 probes 与 8 条排序、after_deep 返回 `stop=continue` 并给出第二波查询；因 60 次请求上限，`reserve(4,20,2)` 失败，第二波未启动；终止 `budget/requests`。
- 路径差异可解释：扩展查询 1 vs 3、深读 2 vs 8、focus/probe 内容不同、after_deep 一个不可用一个 continue；终止都命中请求上限。
- 简报“调查路径”在两轮均渲染：扩展查询与 family/理由、查询收益（候选/独有/初筛/深读/推荐）、深读排序的 gain/cost/focus/probe、本轮终止理由。`evaluate paths` 输出两轮的对比摘要。
- 复盘修复：同一 RQ 出现多个 focus 时，`rank`/`plan` 原先保留最后一个权重；已改为按 RQ 取最大并去重。真实 smoke 记录为修复前输出（focus=2）；修复后 high+normal 会取 3。
- 成本观察：每轮最多 3 个规划阶段（格式/传输重试另计）；两轮都在 `max_requests` 上限前结束，第二波只有在预算/请求允许时才会发生。`gap_resolved`/`coverage_sufficient` 目前由单测覆盖，真实运行仍是请求预算先触发。
- 回归：`uv run --locked pytest -q` = **134 passed**；`node --check` 通过。新增覆盖 planner schema/上下文/查询校验/降权/回退/排序、两波编排、缺口/覆盖终止、查询收益归因与删除、路径 API/简报/CLI；`tests/conftest.py` 的 autouse stub 让既有 live 测试保持单波确定性。

### 研究状态、跨轮任务与认识修正（Step 5）smoke

- 2026-11-28，真实 `deepseek-flash` + 在线 arXiv，`data/step5-smoke-20261128011807.sqlite3`；同一 topic 连续 3 轮 live（为状态总结把 `max_requests` 调到 30、`max_cost` 0.12）。合计 70 次请求 / 0.0997104 美元。[状态轨迹](traces/step5-smoke-2026-11-28.jsonl)
- 轮 1 `7f5f2f85cf9947358051315dd4d5fc1d`：`partial`，30 请求 / 0.0414534 美元；verified 6 篇。状态摘要（模型）：MASPRM 2510.24803v1 报告 per-action/per-agent value 指导 step-level beam search，其余摘要未描述推理时 pooled-successor top-beam 机制；确定性 changes 记录新增核查与收敛叙述。
- 轮 2 `e6ce0c465f6e44109bcec465e3f11c26`：`partial`，30 请求 / 0.0465447 美元；verified 9 篇。`record_corrections` 记录 19 条修正，包括 2611.34132v1 的 relevance `insufficient → contradicted`、R1.1 `unknown → violated` 与卡片字段变化；状态摘要因请求额度耗尽被跳过（`state_unavailable: capacity`），确定性字段仍保存。
- 轮 3 `257c61098186496298159531c60763e6`：`completed`，10 请求 / 0.0117123 美元；verified 11 篇。状态摘要：暂无已核查证据显示推理时按学习步价值排序 pooled successors 并保留 top beam；跨轮 verified 覆盖 6 → 9 → 11，timeline 输出 `verified/papers/facts` 增量与 open-question 变化。
- A→B 证据：轮 1 识别 MASPRM 的候选机制 → 轮 2 修正 2611.34132 的 RQ/规则裁决 → 轮 3 收窄结论并保留未解 verify 任务；`timeline` 可按 run 重放 `new/refuted/converged` 变化。
- 跨轮任务：planner 的 `read`/`verify` 任务与未执行的第二波 `expand` 查询持久化；轮 2/3 继续执行上一轮展开查询（一条因重复被 `dropped`），read 任务在对应论文 verified 后标 `done`，未完成的 verify 任务回 `pending` 并累计 attempts。`tasks` 在 `run_terminated` 中按状态计数。
- 检查点：3 轮共写入 17 条 analyze/verify 检查点；本轮连续运行主要走 reuse，未触发 `checkpoint_hit`；中断续跑的命中路径由单测覆盖（`investigate` 直接复用）。
- 复盘修复：`Gateway.final_reserve` 为 after_deep 规划与状态总结预留请求（先 2 后增至 3，含一次重试）；修复状态模型上下文中 `None` 卡片文本切片导致的 `state_dropped: TypeError`；未解问题按 RQ 的规则/RQ 裁决聚合（answered 规则不再重复计入）；复用条目的 `supersedes` 不重复记录修正。
- 回归：`uv run --locked pytest -q` = **154 passed**；`node --check` 通过。新增 Step 5 的 state/open_questions/tasks/corrections/checkpoint/timeline/简报/API/评审测试；`tests/conftest.py` 增加状态总结 autouse stub，既有 live 测试不受影响。

### 重启对账与调度持久化

- 单测覆盖：遗留 `running` run 标 `interrupted`；`started` 请求改 `remote_status_unknown` 并按预留上界结算（保留真实成本字段）；`active` 候选改 `deferred`；写入 `startup_reconcile` 事件。研究配置 revision、冻结快照、候选终态、请求账本和事件本已持久化，无需额外图状态。
- 调度下一触发时间写入 `schedule(topic, revision, next_due)`。单测覆盖：同一 topic/revision 跨 `Store` 重开保留时间；到期返回、推进后不在同一周期重复返回；配置 revision 变化后重设为新周期。重启后错过的一次到期会立即触发一次，不补跑多个周期。
- 另用两个独立 Python 进程做重启冒烟：进程 A 留下 `running` run、`active` 条目、`started` 请求和过期 schedule；进程 B 启动 `Application` 后得到 run `interrupted`、item `deferred`、request `remote_status_unknown` 且按预留 0.0042 记账，并写入 `startup_reconcile` 事件；`due_topics` 正确返回该过期课题。该冒烟不走真实模型，仅验证持久化状态转换。
- 在途候选在初筛前写入 `items(status='active')`，终态覆盖；取消、异常或重启时标 `deferred`，下一轮 live 通过既有 deferred 查询重纳。已发出但结果未知的请求不会以相同 run 静默重发同一请求；下一轮是新的 run 和新账本，旧请求按未知/预留如实记账。
- 明确**不做** P0 同 run 图状态恢复：不持久化 LangGraph 的下一步动作，不从节点中断处继续。该能力在 `DESIGN.md` 中列为 P1，且与“重启禁止恢复原图位置”一致。

### 已知未完成

- 留出集相关性标签仍为初判（`fixtures/prm-holdout-labels.provisional.json`）；横向矩阵 holdout 已跑并按 `READER_PROTOCOL.md` 生成 AI 第一遍标签（`data/step2-holdout-labels.ai-first-pass.json`），关键事实/矩阵/读者决策指标已计算，但**缺独立人工确认**；2312 Math-Shepherd、2501 DeepSeek-R1 的系统 `review` 与读者 `skip` 分歧需人工裁决。
- 矩阵综合仍有跨运行波动：smoke 第一轮差异/建议被核查全否，简化重试后保留 judgment/建议；用户可见的是核查后的结果，而不是放宽核查。
- 官方 Trap Pack、演示视频、公开提交未完成。
- 本轮 live 仍有 99 个候选延期；扩展查询召回项噪声较大，固定与扩展的增量收益需按参考集继续评估。
- 比较建议在不同运行间仍有波动；当前策略是如实丢弃未获核查支持的建议，而不是放宽核查。

## 候选基线建议

- 冻结同一次实时研究中保存的 MedCoast 和 MASPRM 事实与原文。开发探针暴露了两类问题。模型误用长事实 ID 会丢弃整组结果。候选建议依赖正文未充分支持的训练目标差异时，核查应拦截建议。短 ID 只在当前比较请求内有效，发布时映射回原始事实。逐项核查保留证据独立充分的结果。
- 最终版本在同一批证据和规则下进行了两次独立 DeepSeek 比较核查，每次发布一条候选基线建议。复验提出固定评分器、基础模型与数据，交换 MCTS 和步骤级束搜索，按每题评分器调用次数控制预算。两种控制器能否使用同一状态与评分器接口仍是实施前提。
- 重新下载同一版本官方 PDF，核对 MedCoast 第 2–3 页和 MASPRM 第 3、14 页的裁决引用。相关片段的偏移及 SHA-256 匹配。正文支持两种已报告的搜索机制，对照实验尚未执行。20 项契约测试通过，其中覆盖漏判、重复、乱序和未知条目 ID。 [复验轨迹](traces/deepseek-baseline-suggestion.jsonl)

## Windows DNS 修复后的实时复测

- 通过原来源网关成功取得官方 Atom 和版本化 PDF。原确认课题的三组必含词查询及两条自主扩展均完成七天窗口扫描，候选为空。保留同一 RQ，将验收用固定查询放宽为过程奖励模型或过程监督两个替代词后，发现五篇候选。 [复测基线轨迹](traces/arxiv-live-retest-baseline.jsonl)
- 同窗对照中，从一个空扩展去掉第三个必含词组后，官方 API 返回四篇固定查询之外的候选。随后调整扩展提示，要求机制别名与较宽方法族查询互补。初筛给扩展独有项预留最多两个名额，其余优先处理固定查询候选，包含对上一轮扩展积压的回归覆盖。
- 官方 PDF `2611.30627v1` 的提取文本包含 UTF-16 代理码元，曾使全文索引触发 `UnicodeEncodeError`。规范化现在合并成对码元，并用 U+FFFD 替换无法配对的码元。复用同一份官方 PDF 得到五个可检索片段，偏移及 SHA-256 均匹配。19 项契约测试通过，包含非公网地址拒绝。
- 最终 Web 实时运行 `c2512e2666a94e0a8ca894d1ce973d07` 的固定查询和两条自主扩展均成功。五篇固定查询候选全部进入初筛，扩展产生十一篇独有候选，五篇进入初筛，其中一篇实际下载 PDF 并检索证据。四次 PDF 下载均成功，含一篇种子。共十条完成核查（含种子）、六条延期、一条模型响应不符 schema，运行以 `partial` 交付简报。该轮没有新增扩展独有推荐。 [最终复测轨迹](traces/arxiv-live-retest.jsonl)
- 新发现的 MedCoast 含推理时前缀筛选的正文证据，重下载后复核了六处裁决引文的页码、偏移和 SHA-256。一次实时运行完成对 MASPRM 的历史比较并生成两条差异及一条建议，最终轮的比较核查数量不齐，按 `insufficient` 如实交付。历史比较的稳定性仍有限。

## RQ 查询与证据调查验收

- 17 项契约测试通过，新增覆盖旧查询 OR 兼容、分组查询及 RQ 校验、扩展结果的去重与初筛名额、缺口补查和无据裁决降级。伪造证据 ID 仍被拒绝。
- 真实 DeepSeek 生成了明确型和探索型草案。明确型保留推理时评分参与中间动作选择的要求，把机制说明列为优先项。探索型保留相邻的搜索和决策方向，决定性条件为空。确认时将明确型的重复过滤条件并入一个 RQ，保留草案查询的分组和 RQ 关联。
- 同一确认课题经 Web API 运行。固定版本组使用真实模型及本地保存的官方 Atom/PDF，运行完成，三篇候选分别为 AlphaMath `include`、Math-Shepherd `skip`、DeepSeek-R1 `review`，另有 MASPRM 种子。AlphaMath 进入现有历史比较流程。复查了裁决事实的 15 个引文，页内或字段偏移及哈希均匹配。 [固定版本轨迹](traces/rq-path-fixture.jsonl)
- 独立对照为每篇复用同一次真实初筛输出，两组均执行事实核查，全文组才允许全文调查。AlphaMath 从 `review` 变为 `include`，原文第 5 页说明中间候选如何按评分排序和保留。Math-Shepherd 从 `review` 变为 `skip`，正文区分了逐步评分和完整解答的选择。DeepSeek-R1 两组均为 `review`。这是三篇定向样本的结果。
- 实时组生成了两条有明确补漏理由的扩展查询。固定与扩展扫描均在 HTTP 建连前被来源网关拒绝。Windows 和 WSL 都把两个 arXiv 域名解析为 `198.18.0.0/15` 内的非公网地址。实时结果为 `partial`，扩展独有候选数和增量收益尚不能评估。 [实时轨迹](traces/rq-path-live.jsonl)

## 本地验证

- 在 Windows 的 Python 3.12.7 上生成 `uv.lock` 并安装锁定依赖。
- 12 项契约测试通过，覆盖 LangGraph 全文分支、FTS5、原页偏移与哈希、伪造证据 ID、部分发现窗口、来源同源校验与版本冲突、费用拒绝、实际 PDF 解析子进程、取消后提交拒绝、Windows 子进程终止与非公网来源拒绝。
- 应用实时运行时，`export.arxiv.org` 在环境内解析为非公网地址，来源网关在建立连接前拒绝，运行标为 `partial`，两个固定查询均保留未完成窗口。独立 HTTPS 探针从官方 API 取回五条当前窗口记录，也取得了用于固定候选复现的真实 Atom 与 PDF。应用内实时覆盖和 E1 扩展增量仍待实测。 [应用实时轨迹](traces/arxiv-live-partial.jsonl)
- 官方 Trap Pack、留出集人工复核、赛事视频和公开提交待完成。合成测试与真实运行分别记录。

## 真实 DeepSeek 结果

2026 年 11 月 28 日使用官方 `deepseek-flash`。下表为按高峰、未缓存费率保守记账的美元额。真实数据来自固定版本官方 Atom 和 PDF，正文未随仓库分发。 [官方价格](https://api-docs.deepseek.com/quick_start/pricing/)

| 运行 | 结果 | API 请求 | 记账美元 |
| --- | --- | ---: | ---: |
| 课题草案 | 合法结构化草案，输入 515 token，输出 416 token | 1 | 0.0006537 |
| AlphaMath 摘要组 | `review`，摘要不足以确认候选池排序和剪枝细节 | 2 | 0.0010749 |
| AlphaMath 全文组 | `include`，原文第 5 页支持逐步评分、排序和保留候选。历史比较核查结果项数不齐，记 `insufficient` | 8 | 0.0107439 |
| 五篇留出摘要组 | 3 篇 `include`、1 篇 `review`、1 篇 `error` | 10 | 0.0056250 |
| 五篇留出全文组 | 3 篇 `include`、2 篇 `error`。种子 MASPRM 单独建档 | 22 | 0.0286353 |
| 真实模型请求中止 | 本地 15 ms 停止，业务提交 0，远端状态未知 | 1 | 0.0036963（按预留） |

- 开发阶段的一次完整运行重新从原始 PDF 和 Atom 提取原文，9 个已发布引文的页内或字段偏移与 SHA-256 均能回查。 [全文运行轨迹](traces/deepseek-fulltext.jsonl)
- 留出全文组发布 3 条通过模型核查的双侧差异和 3 条条件性建议。Tree of Thoughts 的提示词评估与 MASPRM 的训练式评分具有可回查的设计差异。最初一轮记录到一次当前论文修复，修复收益尚未做逐项人工评分。 [留出运行轨迹](traces/deepseek-holdout.jsonl) · [Tree of Thoughts 原文](https://arxiv.org/pdf/2305.10601v1#page=4) · [MASPRM 原文](https://arxiv.org/pdf/2510.24803v1#page=5)
- 以原文初判的三篇相关、两篇条件未满足的标签，两组的推荐精确率均为 3/3、召回率均为 3/3。该样本上全文组增加的是证据与双侧对照，同时增加了成本；困难候选出现引用不合法或结论缺证据时被标为 `error`。这些标签仍需独立人工确认，关键事实支持率和建议质量尚未给出人工评分。 [初判标签](fixtures/prm-holdout-labels.provisional.json) · [Math-Shepherd 原文](https://arxiv.org/pdf/2312.08935v1#page=6) · [DeepSeek-R1 原文](https://arxiv.org/pdf/2501.12948v1#page=15)
- 停止探针确实派发了模型请求，取消后无新增业务记录。测试同时覆盖实际 Windows PDF 子进程终止。 [停止轨迹](traces/deepseek-stop.jsonl)

## 首轮样本的原文核对

- **AlphaMath，2405.03553v1**。PDF 第 5 页的 Step-level Beam Search 说明步骤价值模型如何重排候选、保留领先候选并迭代扩展。用于核对价值估计实际参与下一步选择。 [论文 PDF](https://arxiv.org/pdf/2405.03553v1#page=5)
- **OmegaPRM，2406.06592v1**。摘要结合搜索、过程监督和加权自一致性。阅读正文时需要区分搜索用于收集监督数据以及评分用于成品选答的环节。 [论文 PDF](https://arxiv.org/pdf/2406.06592v1)
- **MASPRM，2510.24803v1**。PDF 第 5–6 页解释逐步束搜索对后继状态评分并保留最高分状态，可检查单模型步骤与多智能体状态的比较是否成立。 [论文 PDF](https://arxiv.org/pdf/2510.24803v1#page=5)
- **Let's Verify Step by Step，2305.20050v1**。种子第 7 页的对照按最佳候选完整解答比较过程监督与结果监督，可用于核对步骤级反馈和完整轨迹重排的区别。 [论文 PDF](https://arxiv.org/pdf/2305.20050v1#page=7)

这几篇作为开发探针。`fixtures/prm-holdout.json` 固定另五篇候选版本，涵盖过程监督、推理树搜索、同术语难负例和推理预算对比。用于运行的 PDF 摘要记录于 `fixtures/prm-pdf.sha256`，留出运行配置为 `fixtures/prm-holdout-topic.json`。
