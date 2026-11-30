# PaperWatch

PaperWatch is a research assistant for following a question on arXiv. Given a question, source scope, and budget, it searches for recent papers, screens candidates, retrieves available full text, checks claims against source passages, and produces a reading brief. Runs, evidence, and unfinished work remain available for the next investigation.

**Track:** Research & Study · **Model used in the recorded run:** DeepSeek Flash · **License:** MIT

## Requirements

- Python 3.12 and [uv](https://docs.astral.sh/uv/).
- Internet access to arXiv and a model provider.
- A funded DeepSeek API key, or an OpenAI-compatible HTTPS chat-completions endpoint that supports JSON object responses. Model calls are not mocked in a research run. A key is not needed to run the automated tests.

## Start

From the repository root:

```sh
uv sync --locked
```

Copy `.env.example` to `.env` (`cp .env.example .env` on macOS/Linux, or `Copy-Item .env.example .env` in PowerShell). The shortest setup is to set `DEEPSEEK_API_KEY`; the DeepSeek shortcut uses the official endpoint and `deepseek-flash`. Alternatively, fill in `PAPERWATCH_MODEL_URL`, `PAPERWATCH_MODEL`, `PAPERWATCH_API_KEY`, `PAPERWATCH_INPUT_USD_PER_MTOK`, and `PAPERWATCH_OUTPUT_USD_PER_MTOK` for an OpenAI-compatible provider. Prices are in US dollars per million tokens. Keep `.env` private.

```sh
uv run --locked paperwatch
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). The default workspace is local and does not require registration. Choose **English** in Settings if needed. You can also configure the model in Settings; workspace settings take precedence over `.env`. Settings are stored in the local SQLite database, including the API key in plaintext.

## Try a research run

1. Create a topic. Expand **Advanced configuration** and paste the contents of [`fixtures/demo-english-topic.json`](fixtures/demo-english-topic.json). Review the question, arXiv categories, and the $0.08 per-run model budget, then save.
2. Start a **Live run**. The agent discovers papers, decides which to investigate, checks evidence, and assembles a brief without further input. The monitor shows progress, costs, and unfinished items.
3. Open the reading brief after the run ends. Select a paper and open a cited passage. A result marked **partial** means work or source coverage remains incomplete; it is not a claim that the research question is settled.
4. In the topic library, import a text file or PDF and use **Ask about this document** to ask questions restricted to its verified excerpts. The service must stay open for scheduled monitoring and meeting briefs.

The recorded live run for this topic took about 113 seconds and cost $0.0262284. It was partial, with 59 candidates deferred and one supplemental query only partially observed. Actual cost, results, and duration vary. The `$0.08` limit in the example applies to model calls in one run; it is not a lifetime spending limit. Review any recurring schedule and optional cycle budget before enabling them.

## Inspect and stop

The run monitor shows the current stage and request events. **Stop this run** cancels the current investigation; use **Stop ongoing monitoring** separately to prevent future scheduled runs. Closing the service interrupts active work. On restart, interrupted runs are marked as such, unresolved requests are charged at their reserved upper bound, and in-flight candidates return to the queue. The original execution position is not resumed.

The recorded live trace is [`traces/english-demo-rehearsal.jsonl`](traces/english-demo-rehearsal.jsonl); a cancellation example is [`traces/deepseek-stop.jsonl`](traces/deepseek-stop.jsonl). To export a new run from the default database:

```sh
uv run --locked python -m paperwatch.evaluate --db data/paperwatch.sqlite3 trace RUN_ID
```

## Test and develop

```sh
uv run --locked pytest -q
```

The tests use model substitutes and synthetic inputs; they do not establish research accuracy. The official Trap Pack observations and limitations are in [`tests/trap-pack/RESULTS.md`](tests/trap-pack/RESULTS.md).

The server serves the committed frontend build. After changing the Vue frontend, run `npm ci` and `npm run build` in `frontend/`. On Windows, a desktop executable can be built after installing the frontend dependencies:

```powershell
uv pip install --python .venv\Scripts\python.exe pyinstaller==6.13.0 pywebview==6.1
.\build_windows.ps1
```

The output is `dist/PaperWatch.exe`. It opens in a WebView2 window and requires the Microsoft Edge WebView2 Runtime. Its workspace is under `%LOCALAPPDATA%\PaperWatch`; model settings and data are not included in the executable.

## Limits

- Discovery is restricted to arXiv. Queries, source changes, and budgets limit coverage; an empty result does not mean no relevant work exists.
- Citations locate source text, but neither a citation nor model verification proves a claim is correct. Cross-paper comparisons and recommendations need human review. One real test produced a misleading comparison despite citations on both sides.
- A run can finish partially because of limits, source errors, unprocessed candidates, or pending tasks. Dynamic pagination can miss papers; coverage is not a systematic-review guarantee.
- PDF extraction is text-based, limited to 20 MB and 100 pages; scanned pages need OCR. The app is designed for one local user and one service process.

See [`AGENT.md`](AGENT.md) for the workflow and [`SAFETY.md`](SAFETY.md) for enforced controls and their limits.
