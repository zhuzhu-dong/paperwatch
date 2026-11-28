# 运行轨迹

事件为脱敏 JSONL：含查询、版本 ID、阶段、裁决、计数、费用和错误；不含模型密钥、PDF 全文或私人笔记。论文 PDF 与运行数据库保存在已忽略的 `data/`。

| 文件 | 日期 | 模式 | 说明 |
| --- | --- | --- | --- |
| `live-2026-11-28.jsonl` | 2026-11-28 | live | arXiv 实时固定查询 2 条 + 扩展 2 条；107 候选、8 初筛 + 种子、3 篇深度全文、2 推荐、99 延期、$0.0305。该轮运行时的旧式固定查询尚未记录 RQ 归属（已修复）。 |
| `retry-2026-11-28.jsonl` | 2026-11-28 | retry | 对 RoboEvo 显式重试；全文调查后由 `include/high` 改为 `review`，R1.1 unknown，$0.00313。 |
| `holdout-2026-11-28-abstract.jsonl` | 2026-11-28 | fixture（本地官方 PDF） | 留出集摘要组：3 推荐、2 待复核，$0.00618。 |
| `holdout-2026-11-28-complete.jsonl` | 2026-11-28 | fixture（本地官方 PDF） | 留出集全文组：3 推荐各 1 条双侧差异、3 条建议，$0.02936。 |
| `pair-2026-11-28-abstract.jsonl` | 2026-11-28 | fixture（本地官方 PDF） | 单候选摘要组回归：AlphaMath `review`。 |
| `pair-2026-11-28-complete.jsonl` | 2026-11-28 | fixture（本地官方 PDF） | 单候选全文组回归：AlphaMath `include/high`，1 条差异 + 1 条候选基线建议。 |
| `matrix-2026-11-28.jsonl` | 2026-11-28 | fixture（本地官方 PDF） | 横向矩阵 smoke：复用 AlphaMath + 历史 MASPRM 全文行；judgment、建议与边界保留，首轮核查不充分后简化重试；7 次请求 / $0.0080004。 |
| `holdout-matrix-2026-11-28.jsonl` | 2026-11-28 | fixture（本地官方 PDF） | holdout 横向矩阵：5 篇全文 + 1 摘要；4 行、3 条方法差异、2 条建议、3 条 RQ 边界；27 次请求 / $0.0445266。 |
| `step3-smoke-2026-11-28.jsonl` | 2026-11-28 | live（在线 arXiv） | Step 3 队列/周期 smoke：连续 3 轮共用 backlog 与 cycle；轮 1/2 容量停止，轮 3 为 `budget(requests)`；60 次请求 / $0.0890328；含 `run_terminated`、`discovery`、初筛/核查事件。 |
| `step4-smoke-2026-11-28.jsonl` | 2026-11-28 | live（在线 arXiv） | Step 4 规划 smoke：两个不同 RQ 的主题各一轮；含 `plan`/`plan_unavailable`/`deep_read`/`gap_status`/`query_yield`/`wave`、查询收益与终止理由；20+60 次请求 / $0.1178901。 |
| `step5-smoke-2026-11-28.jsonl` | 2026-11-28 | live（在线 arXiv） | Step 5 状态/任务/修正 smoke：同一 topic 连续 3 轮；含 `state`/`state_unavailable`/`correction`/`task`/`checkpoint_hit`、跨轮任务与 A→B 变化；70 次请求 / $0.0997104。 |
| 更早的 `deepseek-*`、`arxiv-*`、`rq-path-*` | 2026-11-27 | 见文件 | 前一轮开发留下的真实模型/来源轨迹，细节见 `VALIDATION.md`。 |

`mock` 模型仅存在于 `tests/test_pipeline.py`，不生成上述真实轨迹。
