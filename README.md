# Cyber Risk Intelligence

A defensive exposure-review demo built with Next.js and TypeScript. Choose one of three fictional teams, review its exposure factors, and see the effect of adding or closing a control gap. The dashboard ranks mitigation actions by their contribution to the score.

The demo runs in the browser. It uses fixed case data and requires no backend, account, API key, or personal information.

## Scoring

The exposure score adds the weights of the selected factors, up to 100. The demo uses illustrative weights, not empirical probabilities or industry benchmarks. Each factor displays its weight, rationale, and corresponding mitigation.

## Run locally

```sh
cd frontend
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run lint` and `npm run build` from `frontend` to check the app.

## Deploy

Set the project root to `frontend` and use the Next.js preset. Both `/` and `/dashboard` open the same exposure review. The public demo does not use the legacy Python backend retained in this repository.
