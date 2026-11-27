# PaperWatch

PaperWatch 监测 arXiv 上与指定研究问题相关的论文。模型从摘要提出调查缺口，按需检索全文，由独立调用核查原文，再生成含引文和历史差异的阅读简报。

## 本地运行

1. 安装 Python 3.12 和 uv，运行 `uv sync --locked`。
2. 将 `.env.example` 复制为 `.env`。填入支持 JSON object 响应的 OpenAI 兼容 HTTPS chat-completions 完整端点、模型名、密钥与输入输出 token 单价。使用供应商允许的模型及账户套餐，计费单位为美元每百万 token。
3. 运行 `uv run --locked paperwatch`，在浏览器打开 `http://127.0.0.1:8000`。
4. 将 `fixtures/prm-topic.json` 粘贴到课题配置，核对费用上限和来源授权后保存。点“固定候选运行”执行内置版本清单，点“实时运行”按 arXiv 最近更新抓取候选。固定候选默认从 arXiv 获取指定版本，始终使用真实模型。
5. 从监控面板打开简报和文献库。历史事实以本轮建档后冻结的快照为依据。

使用 DeepSeek Flash 时，可用 `DEEPSEEK_API_KEY`、`DEEPSEEK_BASE_URL` 和 `DEEPSEEK_MODEL` 代替通用模型配置。预算按高峰、未缓存的美元费率估算，JSON 调用关闭思考模式。 [DeepSeek 官方价格](https://api-docs.deepseek.com/quick_start/pricing/)

低成本检查使用 `uv run --locked pytest -q`。测试中的合成论文和模型替身用于验证契约。其中的研究判断不能当成真实实验结果。

可将 `PAPERWATCH_FIXTURE_DIR` 指向操作员准备的目录。放入 `papers.json`，内容是包含 `version`、`title`、`abstract`、`updated` 和 `categories` 的论文记录数组。可提供对应的 `版本号.pdf`，旧式版本号中的斜杠改成下划线。缺少本地 PDF 时尝试从授权 arXiv 地址读取。此配置仅用于固定候选运行。
从已保存的官方版本化 Atom 响应生成清单时，运行 `python -m paperwatch.evaluate manifest source.atom`，将输出保存为 UTF-8 的 `papers.json`。

## 评估

- 运行 `uv run --locked python -m paperwatch.evaluate pair fixtures/prm-topic.json`，取得同一 RQ、模型和论文版本的摘要组及完整组运行 ID。可以加 `--versions fixtures/prm-holdout.json` 切换候选版本。先冻结标注和 PDF 哈希，预算不足时按批次执行并汇总全部论文。
- 用 `python -m paperwatch.evaluate brief RUN_ID` 查看简报。评分使用 `python -m paperwatch.evaluate score RUN_ID LABELS.json`。标签包含 `relevant_versions`、`negative_versions`，以及按事实 ID 或 `论文版本:索引` 标记的 `facts`、`deltas` 和 `suggestions` 布尔映射。先核对输出中的未标注项再引用汇总分数。
- 选择运行所属数据库时，在子命令前传 `--db`。评分 live 运行时，固定与扩展查询使用同一运行轨迹，参考集由人工扩大检索后标注。
- 官方 Trap Pack、真实模型效果与留出集结果以实际运行记录为准。参见 [验证记录](VALIDATION.md)。

## 已知边界

单机、单用户、单服务进程。运行随服务重启而中断。PDF 使用文本抽取，扫描页和歧义表格保留未知。来源水位仅代表观察到的返回窗口。核查只衡量已访问原文是否支持作者报告的事实，研究建议仍取决于适用条件。
