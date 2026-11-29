# 读者协议：用一份简报决定下一步

> Phase 0 起，本协议扩展为三类独立标签：`relatedness`（core/adjacent/unrelated）、
> 硬条件（`R*` 满足/违反/未知，`X*` 命中排除才算满足）、以及 `recommendation`
> （include/review/skip）。不要把“相邻工作”“硬条件被满足”“值得推荐”压成一个判断；
> 用例、指标与复现命令见 `fixtures/acceptance/README.md` 与 `fixtures/acceptance/BASELINE.md`。

本协议用于 P0 验收：研究者只读简报（不看论文正文、事件、矩阵 JSON 或文献库徽章），
判断是否能在大部分论文上跳过粗读，并据此决定下一步研究行动。

## 准备

1. 选定一次已完成的运行，固定其 `run_id` 与简报。
2. 先生成标签骨架：
   `uv run --locked python -m paperwatch.evaluate --db <DB> labels <RUN_ID> > labels.json`
   骨架会填入实际版本、关键事实键、矩阵建议 ID；人工把 `null` 改成布尔值或结论。
3. 写下你此刻的“下一步行动”（检索、复现、精读某篇、暂停等），以及信心（1–5）。

## 阅读顺序（盲读）

1. 只读简报开头的统计与每个 RQ 的「横向比较」表、阅读判断、跨论文差异、阅读建议、
   结论边界；先不要展开逐篇阅读卡片、不要打开论文 PDF、不要看系统结论徽章。
2. 对每篇论文记录：
   - `reader_decisions[version]`：`include`（值得读）、`review`（需要确认）、`skip`（可跳过）；
   - `reader_skips[version]`：`true` 表示你可以不亲自粗读；
   - 你的下一步行动是否改变（是/否/原因）。
3. 再看系统结论徽章，标记是否与你的决定一致；不一致时记录原因。

## 事实抽查

从入选论文中抽 2–3 篇，打开简报给出的 PDF 页码，核对关键事实：

- `key_facts["<version>:<ordinal>"] = true/false`：ordinal 为该论文 `decision_basis` 事实
  在简报中出现的顺序（0 基）。
- 若原文不支持，记录原因；不要因为措辞不同就判 false。

## 矩阵建议评分

- `matrix.deltas[id]`：跨论文差异是否具体、两侧都有依据、不是性能排名。
- `matrix.advice[id]`：建议是否可执行，条件与未知是否合理。
- `matrix.boundaries[id]`：边界是否诚实反映覆盖与证据限制。
- ID 形如 `rq1:delta-0`、`rq1:advice-0`、`rq1:boundary-0`、`global:boundary-0`。

## 评分

```powershell
uv run --locked python -m paperwatch.evaluate --db <DB> score <RUN_ID> labels.json
```

重点看：

- `reader_agreement.value`：读者决定与系统结论一致率；
- `reader_skips.value`：可跳过比例；
- `key_facts.value`：关键事实支持率；
- `matrix_deltas`/`matrix_advice`/`matrix_boundaries` 的标注比例与通过率；
- `unlabeled_*`：尚未标注的条目。

## 建议目标（不是硬门槛）

- 可跳过 ≥ 60–70% 论文；
- 读者决策一致 ≥ 80%；
- 关键事实支持 ≥ 90%；
- 矩阵差异/建议可用 ≥ 60–70%；
- 每个已比较 RQ 至少一条结论边界；四个全局边界类型（覆盖/证据/可比性/不确定性）齐全。

记录阅读耗时与信心。协议的目标是检验“简报是否足以替代粗读”，不是替代研究者的最终判断。
