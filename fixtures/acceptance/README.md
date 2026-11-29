# Phase 0 验收基线

本目录冻结了 PaperWatch 的 Phase 0 验收案例、三类人工标签、系统快照和指标报告。它用于回答一个问题：**修复前后，误报是否下降、真阳性是否保住、重跑是否更稳定、安静轮是否更便宜**。

Phase 1 证据契约 v2 的同标签复测见 [`phase1/`](phase1/)（[DIFF.md](phase1/DIFF.md)）；Phase 2 记忆完整性审计见 [`phase2/`](phase2/)（[MEMORY.md](phase2/MEMORY.md)）；Phase 3 可靠性/费用复测见 [`phase3/`](phase3/)（[RELIABILITY.md](phase3/RELIABILITY.md)）。

## 文件

| 文件 | 作用 |
|---|---|
| `selection.json` | 案例选择清单（手工维护，含 run ID、pair、quiet run） |
| `cases.json` | `freeze` 生成的冻结案例定义（标题/摘要、topic、version、runs） |
| `snapshots/2026-11-29.json` | 只读导出的系统输出与遥测（decision、rules、depth、修正、parse 事件、posture） |
| `labels.skeleton.json` | 全 null 标签骨架 |
| `labels.ai-first-pass.json` | Claude 初标，含每条依据；`confirmed=false` |
| `labels.json` | 用户确认后的最终标签；`confirmed=true` |
| `report-2026-11-29.json` | 机器可读指标报告 |
| `BASELINE.md` | 人读基线报告 |

`data/phase0/*.sqlite3` 是原始验收库的只读副本，已被 `data/` 规则忽略，不入库。

## 三类标签

标签刻意分开，避免把“相邻”“硬条件被满足”“值得推荐”压成一个 verdict。

### 1. relatedness（与 RQ 中心概念的关系）

- `core`：论文的中心机制就是 RQ 所问的对象。
- `adjacent`：相邻家族（例如 KV 压缩之于 sparse attention；隐私攻击之于工具选择）。相邻工作可以是有价值的，但**不算满足 RQ**。
- `unrelated`：不同问题。

### 2. gates（硬条件 / 排除规则）

- `R{i}.{j}`：该 RQ 的第 j 个决定性条件。`satisfied` / `violated` / `unknown`。
- `X{i}`：排除规则。**语义相反**：`satisfied` 表示命中排除（应拒绝），`violated` 表示未命中排除（可以通过）。
- exploratory 主题没有硬条件，`gates` 为空。

### 3. recommendation（独立于系统 decision）

- `include` / `review` / `skip`：研究者本人是否建议读、先确认、或跳过。
- `recommendation_depth`：建议读全文还是摘要即可。

`recommendation` 与系统 `decision` 使用同一词表，但必须独立标注；系统 include 不一定等于人类推荐。

### 4. corrections（模型修正）

- `genuine`：新证据导致 decision / gate / priority / fact 的真实变化。
- `wording`：卡片或 gap 的措辞更新，不是认识变化。
- `false`：过度修正或回归。
- `kind="review"` 的人工 exclude/restore 不计入模型修正精确率。

## 指标定义

- **include 严格精确率**：系统 include 中，`relatedness=core` 且所有 R/X 条件按语义通过（R=satisfied，X=violated）的比例。
- **include 仅 relatedness 精确率**：只看 `relatedness=core`。
- **include 召回率**：人类认可（core + 条件通过）且系统 include 的比例。
- **硬条件假阳性**：系统判 `R*` satisfied、人类判 violated 的 rule 比例；`unknown` 另计为证据缺口。
- **推荐一致率**：系统 decision 与人类 recommendation 完全一致的比例。
- **同输入重跑一致率**：同一论文、同一主题、两次 fresh retry 的 decision / priority / depth / gate / reading_verified 一致率。
- **全文→摘要回退**：同一 topic+RQ 下，较晚 run 的 `item_reading.level` 从 fulltext 降到 abstract。
- **修正精确率**：genuine / (genuine+false)；wording 率单列。
- **安静轮成本**：`run_posture.new_base + new_expanded == 0` 的 live run；旧 run 用 `cases.json.quiet_runs` 人工清单。记录请求、成本、修正、全文重读。

## 复现命令

```powershell
# 1. 定向补跑（真实模型；写 data/phase0）
uv run --locked python -m paperwatch.evaluate --db data/phase0/acceptance.sqlite3 rerun <TOPIC> <VERSION> --times 2 --fresh

# 2. 冻结案例
uv run --locked python -m paperwatch.evaluate freeze --db-root data/phase0 --selection fixtures/acceptance/selection.json --out fixtures/acceptance/cases.json

# 3. 只读快照
uv run --locked python -m paperwatch.evaluate snapshot --cases fixtures/acceptance/cases.json --db-root data/phase0 --out fixtures/acceptance/snapshots/2026-11-29.json

# 4. 标签骨架
uv run --locked python -m paperwatch.evaluate labels --cases fixtures/acceptance/cases.json --snapshot fixtures/acceptance/snapshots/2026-11-29.json --out fixtures/acceptance/labels.skeleton.json

# 5. 指标
uv run --locked python -m paperwatch.evaluate baseline --cases fixtures/acceptance/cases.json --labels fixtures/acceptance/labels.json --snapshot fixtures/acceptance/snapshots/2026-11-29.json --out fixtures/acceptance/report-2026-11-29.json

# 6. 原始响应回查
uv run --locked python -m paperwatch.evaluate --db data/phase0/acceptance.sqlite3 responses <RUN> --status malformed --raw
```

## 本轮成本

- 8 次定向 retry，56 次模型请求，7 次非 ok，**$0.1084**（硬上限 $0.15）。
- 补跑前删除目标版本的 `stage_checkpoint`，确保是独立样本。
- 原始 `data/acceptance*.sqlite3`、`data/step2-holdout.sqlite3` 未修改。

## 维护约定

- 新增案例：改 `selection.json`，重跑 `freeze` → `snapshot` → `labels`，再补标签。
- 修改代码后：重新 `snapshot` + `baseline`，用同一 `labels.json` 比较前后。
- 不要直接编辑 `snapshots/` 或 `report-*.json`；它们是生成物。
- 确认标签前，报告状态保持 `provisional`；不要把 AI 初标当成独立人工真值。
