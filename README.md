# Bank Sourcing Risk Agent

Merlin Risk is an independent interview prototype for a fictional EU bank procuring a fraud detection platform. Compare three bids, investigate a shared cloud dependency, request revised terms and record a human decision.

## Interview walkthrough

Run `npm ci` on a fresh checkout, then `npm run dev`. Open the local URL printed by Vite. This version runs entirely in React and Mantine. Supplier documents, analysis, responses and routing are simulated. Changes to the draft appear in the record. The scripted reply stays the same.

Open **Home → Sourcing events → Fraud detection platform → Risk assessment**. The other six events are illustrative summaries. **New event** adds local drafts. Settings preview delegated authority without changing the script.

1. Start with the €300,000 annual price difference. The bank has yet to realise any savings.
2. Choose **Explore dependency** and inspect NordicShield’s terms. Contrast three existing critical services on Cirrus with one on Atlas.
3. Select **Review clarification**, edit the draft and choose **Approve and send**.
4. Click **Simulate supplier reply**. Compare the offers and explain why the hosting risk remains.
5. Click **Review decision**. Prepare an escalation or select FinGuard, then confirm and download the decision record.

Visit **Approvals** to show the routed review. The circular arrow next to **Demo mode** resets the walkthrough, local drafts and preferences. Use it before presenting. The demo stores its state locally and makes no external requests.

## Original API prototype

![Sourcing event with supplier bids and cloud dependencies](docs/event.png)

## Backend setup

Use Node 22.12+ with npm and [uv](https://docs.astral.sh/uv/). Run from the repository root.

```sh
npm ci
npm run build
uv sync --locked
uv run uvicorn server:app --port 8017
```

Open [the demo](http://127.0.0.1:8017/live.html). No account or model key is required. For frontend development run the API on port 8000 and use `npm run dev` in another terminal.

## Five-minute walkthrough

1. Inspect NordicShield's €1.20M bid and open **Proposal**. Look at Cirrus Cloud's three existing critical services.
2. Choose **Run assessment → Assess sample bid**. Inspect the quoted terms and four open checks.
3. Select **Request clarification**, review the draft, enter a reason and confirm. Reload and open **View assessment** to demonstrate persistence.
4. Choose **Reassess proposal → Use revised sample**. Audit, residency and exit terms now pass. Escalate the remaining concentration issue with a reason.
5. Return to **Event overview**, select FinGuard, run its assessment and approve it for award review. The activity log shows the decision. No supplier receives a message or award.

Use **New assessment** on the assessment tab to start over for a supplier. A private browser window gives a fresh demo. The browser stores the latest case ID per supplier. SQLite keeps historical checkpoints and uploaded text in `cases.sqlite` until you remove the database with the server stopped.

## How it works

React, TypeScript, Tailwind and Lucide provide the interface. FastAPI streams LangGraph updates as server-sent events. The Python graph extracts evidence, looks up the fictional service inventory, evaluates four rules, drafts clarification questions and pauses for a decision. A revision resumes the same thread. The API checks open findings and revision numbers before accepting decisions.

Default mode uses deterministic parsing. To enable model-assisted evidence extraction and a reviewer note, set `OPENAI_API_KEY` to your API key and `RISK_MODEL` to an OpenAI model ID supporting structured output before starting the server. This sends proposal text to the model provider. Only use synthetic documents. Missing credentials, failed calls or unverified quotes fall back to local rules. The model cannot approve a supplier.

## Scope

- One sourcing event. Commercial details are fixed. Upload a UTF-8 TXT or text PDF up to 1 MB, 10 pages and 20,000 characters. Use [sample wording](samples/Revised.txt). The checks recognize a narrow set of exact clauses. Other language may need manual review. No OCR.
- Three existing services and 180 days of transition support are fictional bank thresholds. [DORA Articles 29 and 30](https://eur-lex.europa.eu/eli/reg/2022/2554/oj) provide context for concentration, audit and exit review. This demo cannot establish legal compliance.
- Portfolio statistics and monitoring are illustrative. Supplier and contract views use event data. Communications, committee routing and awards are simulated. No external integrations or authentication. Keep the single-process server on localhost.

## Tests

```sh
uv run python -m unittest -v
npm run build
npm test
```

Browser tests use installed Google Chrome and start an isolated API on port 8027 with an in-memory database and model calls disabled. Python tests mock the model endpoint.
