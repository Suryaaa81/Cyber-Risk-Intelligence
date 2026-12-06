# Cyber Risk Intelligence

A defensive exposure-review workspace built with Next.js and TypeScript. Choose one of three fictional teams, review its exposure factors, and see the effect of adding or closing a control gap. The dashboard ranks mitigation actions by their contribution to the score.

[Open a custom assessment](https://cyber-risk-exposure-review.vercel.app/assessment)

## Complete an assessment

1. Select **Custom assessment** and name your review.
2. Mark each control as unreviewed, in place, or a gap. Record evidence or notes for each control.
3. Review the known exposure score and prioritized mitigation list.
4. Save one draft in your browser and use **Restore draft** to resume later. Download a text report to keep or share a copy.

The workspace runs in the browser and requires no backend, account, or API key. A partial assessment’s score is provisional because unreviewed controls are excluded.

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

Set the project root to `frontend` and use the Next.js preset. The `/` and `/dashboard` routes open the sample cases, and `/assessment` opens the custom form directly. The public demo does not use the legacy Python backend retained in this repository.
