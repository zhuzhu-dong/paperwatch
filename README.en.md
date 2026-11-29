# PaperWatch

[中文使用说明](README.md)

PaperWatch monitors arXiv for papers that address your research questions. It screens abstracts, retrieves full text when needed, checks claims against passages in the source, and produces a reading brief with citations. The workspace also supports imported materials, evidence-based questions and scheduled meeting briefs.

## Run locally

1. Install Python 3.12 and uv, then run `uv sync --locked` from the project root.
2. Copy `.env.example` to `.env`. Set `PAPERWATCH_MODEL_URL` to the full HTTPS chat-completions endpoint of a provider that supports JSON object responses. Supply its model ID, API key and input/output prices in US dollars per million tokens. Keep the key in your local environment.
3. Run `uv run --locked paperwatch` and open [the local workspace](http://127.0.0.1:8000). Register the first time to become the owner of this local workspace. Sign in on subsequent visits.
4. Choose **English** on the sign-in page or open the account menu and select **Settings → Language → English**. The browser remembers your choice. Changing it while signed in also selects the language for scheduled work. Existing research text, operator notes and source quotations retain their original wording.

## Run a research topic

Open **Home → Create topic** or select **Start with an example**. Describe the research intent and questions. Choose a monitoring interval or a single run, review the arXiv categories and spending limits, and save the configuration. A generated configuration draft uses the model and has its own budget. You can also paste a prepared configuration such as `fixtures/prm-topic.json` into the advanced editor.

Choose **Live run** to discover recent arXiv updates. **Fixed-candidate run** uses the configured paper versions and still calls the configured model. To provide local evaluation material, set `PAPERWATCH_FIXTURE_DIR` to a directory containing `papers.json` and optional version-named PDFs. Each manifest record needs a version, title, abstract, update timestamp and categories.

The **Run monitor** displays stages, spending and outstanding candidates. When a run ends, open **Reading brief** or download the Markdown. Each research question can have a cross-paper comparison, reading order and limitations. Check the linked page or abstract before relying on a claim. Technical failures and deferred papers are recorded separately from research decisions.

## Work with the library

- **Papers** lets you search, filter, open evidence, review recommendations and record your own decisions.
- **Materials** accepts Markdown, UTF-8 text, HTML snapshots and PDFs. Text files may be up to 256 KiB. PDFs may be up to 20 MB, with extraction limited to 100 pages. Scans need OCR first. Set an analysis budget before sending the material and research questions to your configured model. For a JSON reading list, preview and select valid entries before importing.
- **Topic Q&A** answers questions using verified excerpts and links to their sources. Answers can report conflicting claims or insufficient evidence.
- **Meeting briefs** schedules a one-time delivery in local time with up to ten recommendations. Delivery selects previously verified items for the topic and requires no new model call. Keep the local service running for delivery at the scheduled time. Overdue deliveries are picked up on restart.

## Development and evaluation

The server uses the bundled Vue frontend. After editing it, run `npm ci` and `npm run build` in `frontend`. For interactive development, `npm run dev` proxies API requests to the local service on port 8000.

Run `uv run --locked pytest -q` for the automated checks. Run `uv run --locked python -m paperwatch.evaluate --help` for evaluation commands. To export a stored run as an English brief, use:

```shell
uv run --locked python -m paperwatch.evaluate --db data/paperwatch.sqlite3 --language en brief RUN_ID
```

The service is designed for one local owner and one server process. Restarting it interrupts active research runs. See the [development notes](DEVELOPMENT.md), [validation records](VALIDATION.md) and [reader protocol](READER_PROTOCOL.md) for evaluation scope and known limitations.
