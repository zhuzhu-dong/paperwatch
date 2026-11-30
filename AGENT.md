# PaperWatch agent

**Track:** Research & Study

**Recorded model:** DeepSeek Flash through its HTTPS chat-completions API. Other OpenAI-compatible providers can be configured.

## Job and input

A researcher provides a question, arXiv categories, search terms, run limits, and a model budget. They review and save the configuration before starting a run or enabling a schedule. The agent works within those settings; it does not send email, publish content, or execute commands proposed by a paper.

## Run

1. Search arXiv for recent updates and merge candidates with the topic's waiting queue. A bounded planner can propose additional searches and identify evidence gaps.
2. Screen abstracts. For selected candidates, retrieve authorized arXiv full text and search it for passages relevant to the question.
3. Ask the model to propose claims and make a separate verification call. Program checks enforce the citation and schema contracts before saving a result. When evidence is missing, the result may remain unresolved or be deferred.
4. Compare eligible results with a snapshot of the same research question's history. Save the reading cards, evidence, progress, costs, and brief. Follow-up tasks and candidates can continue in later live runs.

Imported documents use a separate analysis and review path. Topic Q&A draws on verified paper and document excerpts; a question can be restricted to a specific paper or document. Meeting briefs select previously reviewed material without a new model call.

## Tools and storage

- Python, FastAPI, SQLite, Pydantic, LangGraph, HTTPX, and pypdf; Vue and TypeScript for the workspace.
- arXiv API for metadata and arXiv PDF endpoints for source text. The gateway restricts and validates source requests; PDF extraction runs in a separate process.
- OpenAI-compatible chat-completions API for planning, screening, analysis, verification, and synthesis. The program, not the model, controls network access, limits, storage, and final state changes.
- SQLite stores topic revisions, runs, candidates, evidence-bearing results, review decisions, events, and request accounting. See the JSONL traces in `traces/` for recorded events.

## Boundaries

Source coverage is limited to arXiv and the queries and time windows actually observed. Retrieved text can be incomplete. Model verification checks support in accessed text; it does not establish that authors' experiments or cross-paper conclusions are correct. The application can stop with partial results, deferred candidates, or unresolved tasks. Scheduled runs require the service to be running; a restart marks interrupted runs and does not resume their exact execution position.
