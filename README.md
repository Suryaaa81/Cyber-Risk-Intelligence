# Cyber Risk Intelligence

A defensive exposure-review workspace built with Next.js and TypeScript. Choose one of three fictional teams, review its exposure factors, and see the effect of adding or closing a control gap. The dashboard ranks mitigation actions by their contribution to the score.

[Open a custom assessment](https://cyber-risk-exposure-review.vercel.app/assessment)

## Live workflows

| Workflow | How it works |
| --- | --- |
| Text screening | Detect categories such as published contact details and sensitive workflow references. |
| URL screening | Check indicators in an HTTP(S) address locally. The app never loads the destination or its page content. |
| CSV intake | Parse comma-separated files, including quoted fields. |
| PDF intake | Read selectable text from PDFs in a browser worker. Scanned PDFs require copied or OCR text. |
| Scoring and mitigation | Sum visible rule weights once per category, show match counts, and rank mitigations by weight. |
| Sector guidance | Provide a static checklist for general, finance, education, and IT reviews. |
| PDF report | Export findings and recommendations without raw input. |
| Custom assessment | Review controls manually, record evidence, save a local draft, and export a text report. |

[Open content screening](https://cyber-risk-exposure-review.vercel.app/screen)

Implementation: Next.js App Router and TypeScript, PDF.js for local document extraction, Papa Parse for CSV, jsPDF for report generation, and browser storage for draft assessments. Rules identify categories and counts. They do not generate targeted attack content or make probabilistic claims.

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

Set the project root to `frontend` and use the Next.js preset. The `/` and `/dashboard` routes open the sample cases, and `/assessment` opens the custom form directly. The public application does not use the legacy Python backend retained in this repository. The build copies the PDF.js worker into the public assets.
