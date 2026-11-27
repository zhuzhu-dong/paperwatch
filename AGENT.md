# PaperWatch · Research & Study

用户确认研究问题、版本化筛选规则、来源、周期和费用后，应用可以在一轮中自行发现、调查、核查、归档和出简报。

- Python、FastAPI、SQLite、LangGraph StateGraph。外部模型通过 OpenAI 兼容 chat-completions 接口配置。真实运行事件记录所用模型名和价格。
- 来源工具只连接 arXiv。模型可以提出限额内的检索词、当前文献的全文检索和历史证据补查。模型输入中的外部内容视为数据。
- 提案和核查各自调用。程序检验授权引用、规则和 RQ 后生成裁决。历史差异独立核查，简报读取已提交条目。
