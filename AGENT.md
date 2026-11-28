# PaperWatch · Research & Study

用户确认研究问题、版本化筛选规则、来源、周期和费用后，应用可以在一轮中自行发现、调查、核查、归档和出简报。

- Python、FastAPI、SQLite、LangGraph StateGraph。外部模型通过 OpenAI 兼容 chat-completions 接口配置。真实运行事件记录所用模型名和价格。
- 来源工具只连接 arXiv。模型可以提出限额内的检索词、当前文献的全文检索和历史证据补查。模型输入中的外部内容视为数据。
- 提案和核查各自调用。程序检验授权引用、规则和 RQ 后生成裁决。历史差异独立核查，简报读取已提交条目。
- 单篇事实图包含初筛后的全文准备、事实分析、独立核查和至多两次修复检索；比较与比较核查在事实图之外执行，建议未获核查支持时丢弃。
- 阅读卡片：初筛（Triage）与全文分析（analyze）产出 method/contribution/baseline/metric/limitation；字段引用 claim 下标，未获支持的保留文字并标注；全文卡在抓取后做一次本地章节检索；结果镜像到 `item_reading`，简报与文献库按全文/摘要级渲染。
- 横向比较：本轮与同调查历史全文卡确定性拼表；每个 RQ 一次模型综合 + 独立核查，产出阅读顺序、跨论文差异、阅读建议和 RQ 边界；全局覆盖/证据/可比性/不确定性边界由程序生成。摘要卡单独成全局"仅摘要"带。结果写入 `run_matrix`（schema v3），简报渲染 Markdown 表与横向滚动。
- 候选队列与周期：live 运行把发现与延期候选写入 `backlog`（状态机、优先级、老化与失败退避），从队列跨轮准入，复刻原初筛顺序；可选 `Topic.cycle_cost` 限制一次调查周期的模型花费（花费从请求账本派生），每轮写 `run_terminated` 终止理由（drained/budget/capacity/low_yield/error/cancelled）。重启/取消释放 active 队列项；人工 `exclude/restore` 同步队列。`/api/topics/{id}/estimate` 估算剩余轮数与周期数，`/backlog` 查看队列，`/digest` 与 `evaluate digest` 汇总新增/推荐/延期/花费/异常。
- 缺口驱动规划：live 每轮最多 3 次 `plan`（start/after_screen/after_deep），输出扩展查询、RQ focus、缺口 probes 与 stop；只影响查询选择与深读顺序，准入、裁决与引用核查不变。`discover(..., planner)` 与 `run_queries` 支持最多 2 波扩展；深读按 gain/cost 排序，probe 在 triage 未给检索词时注入 `proposal.search`。`storage` v5 新增 `run_plan`/`run_query_yield`；简报“调查路径”、`GET /api/runs/{id}/plan`、`evaluate plan|paths`。
- 研究状态与跨轮任务：`storage` v6 新增 `research_state`（每 run 每 RQ）、`open_questions`、`tasks`、`notes`、`corrections`、`stage_checkpoint`。live 每轮末差分同论文旧结果（decision/relevance/rule/card/gap）与模型声明的 `supersedes`，写 `corrections`；`build_state` 保存确定性覆盖/未解问题/变化 + 1 次模型总结。planner 任务与未执行查询跨轮继续（`read` 优先准入、`expand` 经 `run_queries`、`verify` 并入 probes），未完成计尝试/过期丢弃。`investigate` 支持 analyze/verify 检查点（不缓存页面）。简报“研究状态/本轮修正/待办任务”、`/api/topics/{id}/state|tasks`、`/api/runs/{id}/corrections`、`evaluate state|timeline`。
- 重启对账：遗留运行标 `interrupted`，已发出未结算请求标 `remote_status_unknown` 并按预留记账，在途条目标 `deferred` 由下一轮重纳；定时下一触发时间持久化。不恢复 LangGraph 原图位置，也不持久化下一步动作（P1）。
- 简报按 RQ 分组，列出关联判断、决定性条件、原文引文、双侧差异、条件性建议和待确认项；文献库支持按 RQ/结论/优先级过滤及人工复核。
- 当前完成度、真实运行证据、已知偏差和后续优先级见 [DEVELOPMENT.md](DEVELOPMENT.md)，真实轨迹见 `traces/`。
