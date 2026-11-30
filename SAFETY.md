# Safety and operational limits

## Permissions

PaperWatch listens on `127.0.0.1` in its default local mode. It does not require a login in that mode, so anyone with access to the same local machine can reach the workspace. Do not expose the service to the public network. Source retrieval accepts HTTPS from `arxiv.org` and `export.arxiv.org`; it validates DNS addresses, redirects, content type, and response size. Model calls go to the configured provider, and research questions and selected source text are sent to that provider.

The model cannot execute shell commands or choose arbitrary network URLs through the research tools. Imported content is untrusted; document processing isolates identified hidden or instruction-like text before model calls. This reduces exposure, but is not a guarantee against prompt injection. See `tests/trap-pack/RESULTS.md` for what was and was not tested.

## Budgets and cancellation

Each run has limits for model cost, request counts, source requests, time, and candidate capacity. A request reserves an estimated upper cost before it is sent; the ledger records reported usage or an estimate. Accurate pricing depends on the rates configured by the user and provider behavior. The optional cycle budget covers model calls for a cycle, not lifetime expenditure or other charges. Scheduled monitoring can start more runs while the service remains active.

**Stop this run** requests cancellation of the current investigation. **Stop ongoing monitoring** separately prevents future scheduled runs; it does not cancel the current run. PDF parsing runs in a subprocess, with model credentials removed from its environment, and has size, page, and time limits. Cancellation attempts to terminate a running parser. These controls are not a single global stop switch.

## Recovery and evidence

A restart marks unfinished runs interrupted. In-flight candidates are released for future runs; a model request sent without a final response is marked `remote_status_unknown` and charged at its reserved upper bound. The program does not resume the precise execution position, and remote cancellation cannot prove that a provider stopped processing.

Run events, request accounting, source passages, and decisions are stored locally. The monitor and JSONL trace show what the application recorded, but not every provider-internal action. API keys saved in workspace settings are plaintext in SQLite; `.env` and `data/` are ignored by Git. Review traces and repository history for secrets before making a repository public.

A cited passage and an independent model check do not guarantee correctness. Verify consequential facts, comparisons, and recommendations against the original sources.
