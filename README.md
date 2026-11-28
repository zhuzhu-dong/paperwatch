# PaperWatch

PaperWatch 监测 arXiv 上与指定研究问题相关的论文。模型从摘要提出调查缺口，按需检索全文，由独立调用核查原文，再生成含引文和历史差异的阅读简报。

当前完成度、与 `DESIGN.md` 的差异、真实运行记录和后续优先级见 [开发进度与接手说明](DEVELOPMENT.md)。

## 本地运行

1. 安装 Python 3.12 和 uv，运行 `uv sync --locked`。
2. 将 `.env.example` 复制为 `.env`。填入支持 JSON object 响应的 OpenAI 兼容 HTTPS chat-completions 完整端点、模型名、密钥与输入输出 token 单价。使用供应商允许的模型及账户套餐，计费单位为美元每百万 token。
3. 运行 `uv run --locked paperwatch`，在浏览器打开 `http://127.0.0.1:8000`。
4. 将 `fixtures/prm-topic.json` 粘贴到课题配置，核对费用上限和来源授权后保存。点“固定候选运行”执行内置版本清单，点“实时运行”按 arXiv 最近更新抓取候选。固定候选默认从 arXiv 获取指定版本，始终使用真实模型。
5. 从监控面板打开简报和文献库。历史事实以本轮建档后冻结的快照为依据。每个 RQ 先给出横向比较矩阵（本轮 + 同调查历史全文卡）、阅读判断、跨论文差异、阅读建议与结论边界；随后逐篇给出阅读卡片（全文级或仅摘要级）、原文事实、双侧差异、条件性建议、待确认问题和附录审计。文献库可按推荐结论、优先级和 RQ 过滤，支持搜索卡片文本，以及确认、排除、备注、恢复和重试。

运行默认上限为 30 分钟、60 次模型请求、40 次来源请求、8 篇初筛、3 篇深度调查，均可在课题配置中收紧。费用上限由用户显式授权。

使用 DeepSeek Flash 时，可用 `DEEPSEEK_API_KEY`、`DEEPSEEK_BASE_URL` 和 `DEEPSEEK_MODEL` 代替通用模型配置。预算按高峰、未缓存的美元费率估算，JSON 调用关闭思考模式。 [DeepSeek 官方价格](https://api-docs.deepseek.com/quick_start/pricing/)

低成本检查使用 `uv run --locked pytest -q`。测试中的合成论文和模型替身用于验证契约。其中的研究判断不能当成真实实验结果。

可将 `PAPERWATCH_FIXTURE_DIR` 指向操作员准备的目录。放入 `papers.json`，内容是包含 `version`、`title`、`abstract`、`updated` 和 `categories` 的论文记录数组。可提供对应的 `版本号.pdf`，旧式版本号中的斜杠改成下划线。缺少本地 PDF 时尝试从授权 arXiv 地址读取。此配置仅用于固定候选运行。
从已保存的官方版本化 Atom 响应生成清单时，运行 `python -m paperwatch.evaluate manifest source.atom`，将输出保存为 UTF-8 的 `papers.json`。

## 组会阅读简报

从课题首页点「组会简报」，按浏览器本地时间设置一次交付和推荐上限（1–10 篇）。服务每 5 秒检查到期计划；关闭浏览器不影响交付，服务离线时错过的计划会在下次启动后补发。可取消尚未交付的计划。

简报使用预约时的研究问题，以及截止前已结束的研究运行中核查并推荐的论文。优先选择高优先级和有全文定位的条目，展示研究问题、入选依据、引文及对应页码或摘要。自动排除种子基线、已排除论文和本课题往期已推荐的同一论文；没有合格条目时仍保存一期空简报。每期内容固定，交付本身不调用模型。需要自动检索新论文时，在课题配置中另行开启持续监测。

## 评估

- 运行 `uv run --locked python -m paperwatch.evaluate pair fixtures/prm-topic.json`，取得同一 RQ、模型和论文版本的摘要组及完整组运行 ID。可以加 `--versions fixtures/prm-holdout.json` 切换候选版本。先冻结标注和 PDF 哈希，预算不足时按批次执行并汇总全部论文。
- 用 `python -m paperwatch.evaluate brief RUN_ID` 查看简报。评分使用 `python -m paperwatch.evaluate score RUN_ID LABELS.json`。标签包含 `relevant_versions`、`negative_versions`，以及按事实 ID 或 `论文版本:索引` 标记的 `facts`、`deltas` 和 `suggestions` 布尔映射。先核对输出中的未标注项再引用汇总分数。
- 矩阵评估：`python -m paperwatch.evaluate matrix RUN_ID` 查看持久化矩阵，`labels RUN_ID` 输出带实际 ID 的标签骨架；`score` 额外报告 `key_facts`（稳定 `版本:序号`）、`matrix_deltas`/`matrix_advice`/`matrix_boundaries`、`reader_agreement` 与 `reader_skips`。人工阅读协议见 [READER_PROTOCOL.md](READER_PROTOCOL.md)。
- 选择运行所属数据库时，在子命令前传 `--db`。评分 live 运行时，固定与扩展查询使用同一运行轨迹，参考集由人工扩大检索后标注。
- 官方 Trap Pack、真实模型效果与留出集结果以实际运行记录为准。参见 [验证记录](VALIDATION.md)。

## 已知边界

单机、单用户、单服务进程。运行随服务重启而中断；启动时遗留运行标为 `interrupted`，已发出但未结算的模型请求标为远端状态未知并按预留上界记账，在途候选标为延期，由下一轮重新准入；不恢复原图位置。定时运行的下一触发时间持久化在 SQLite，重启后继续按计划触发。实时运行把发现与延期候选写入持久队列 `backlog`（按论文去重、失败退避、14 天老化），每轮从队列准入并写 `run_terminated` 终止理由；可选的 `Topic.cycle_cost` 只限制一次调查周期的模型请求费用，`/api/topics/{id}/estimate` 的剩余轮数/周期数是基于最近运行成本与周期预算的估算。固定候选与重试运行不读写该队列。实时运行每轮最多 3 次规划（扩展查询、深读 focus、缺口 probes、终止判断），规划不可用时不扩展、只做确定性排序；`max_candidates`/`max_deep` 是每波上限，最多 2 波（仅规划返回继续时进入第二波）；查询收益按主来源归因，后续轮次的深读不回溯到发现轮。实时运行每轮末保存研究状态（确定性字段 + 1 次模型总结）与认识修正，跨轮任务与未解问题进入下一轮；analyze/verify 检查点仅用于中断续跑（24h、修正失效、不缓存 PDF 页）。用户 note 不计入模型证据。PDF 使用文本抽取，扫描页和歧义表格保留未知。来源水位仅代表观察到的返回窗口。核查只衡量已访问原文是否支持作者报告的事实，研究建议仍取决于适用条件。真实运行受候选数量、初筛额度和时间限制，未处理条目会标为延期并在简报附录列出；比较与建议由独立模型核查，未获支持的结论会如实丢弃或标为证据不足。

## 导入课题资料

在首页课题卡片或课题资料库点击「导入资料」。Markdown 和 TXT 按行分析；HTML 保存为离线网页快照，图片替代文本和识别出的隐藏文本单独标记；PDF 保存原件并按页提取、引用，超过单次分析容量时展示节选范围。PDF 最大 20 MB、100 页，扫描件需要先做 OCR。文本文件为 UTF-8，最大 256 KiB。导入并分析会使用课题的研究问题和指定预算；其他任务运行期间先保存，稍后可手动分析。

阅读清单 JSON 支持条目数组或带 `items` 数组的对象。条目需要标题，可带 ID、年份和 DOI。先预览完整记录、截断位置和字段问题，再勾选有效条目确认入库；此流程无需调用模型。手动导入的 PDF 和阅读清单条目也显示在课题资料库的论文页。手动导入无需配置 `PAPERWATCH_FIXTURE_DIR`。

正式工作台首次打开时需注册本机唯一的工作区账号，该账号管理现有数据库中的全部课题；以后使用同一邮箱和密码登录。默认监听本机回环地址。首页创建或修改课题，在确认运行预算后启动实时调查；按课题打开资料库可查看论文、复核条目或导入研究笔记。
