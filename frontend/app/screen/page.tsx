"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, Download, FileSearch } from "lucide-react";
import { analyze, screeningReport, sectorAdvice } from "../screening";
import type { Analysis, IntakeKind, Sector } from "../screening";
import { readInput, textLimit } from "../read-input";
import { downloadPdf } from "../report";

const kinds: IntakeKind[] = ["Text", "URL", "CSV", "PDF"];
const example = "The finance manager posted bank details and invoice approval steps. Direct questions to finance@example.org.";

export default function ScreenPage() {
  const [kind, setKind] = useState<IntakeKind>("Text");
  const [sector, setSector] = useState<Sector>("General");
  const [input, setInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<Analysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const upload = kind === "CSV" || kind === "PDF";

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setResult(null);
    setBusy(true);
    try {
      const text = upload && file ? await readInput(file, kind) : input;
      if (!text.trim()) throw new Error("Add content to screen.");
      setResult(analyze(text, kind, sector));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The input could not be screened.");
    } finally {
      setBusy(false);
    }
  }

  async function exportReport(analysis: Analysis) {
    setBusy(true);
    setError("");
    try {
      await downloadPdf(screeningReport(analysis), "cyber-risk-screening.pdf");
    } catch {
      setError("The PDF report could not be downloaded. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="top"><div className="container bar">
        <Link href="/"><ArrowLeft aria-hidden="true" /> Exposure review</Link>
        <Link href="/assessment">Custom assessment</Link>
      </div></header>
      <main className="container">
        <div className="intro">
          <p className="label">Data exposure</p>
          <h1>Screen content</h1>
          <p>Review text, documents, or a URL for common exposure indicators. Inputs are processed in this browser.</p>
        </div>
        <div className="dashboard">
          <form className="panel" onSubmit={submit} aria-busy={busy}>
            <h2><FileSearch aria-hidden="true" /> Screening input</h2>
            <fieldset disabled={busy} className="intake-fields">
              <label className="case-label">Input type
                <select value={kind} onChange={event => {
                  setKind(event.target.value as IntakeKind);
                  setInput(""); setFile(null); setResult(null); setError("");
                }}>{kinds.map(item => <option key={item}>{item}</option>)}</select>
              </label>
              <label className="case-label">Sector
                <select value={sector} onChange={event => { setSector(event.target.value as Sector); setResult(null); }}>
                  {Object.keys(sectorAdvice).map(item => <option key={item}>{item}</option>)}
                </select>
              </label>
              {upload ? <label className="case-label">Choose {kind} file
                <input key={kind} className="intake-file" type="file" accept={kind === "PDF" ? ".pdf,application/pdf" : ".csv,text/csv"}
                  onChange={event => { setFile(event.target.files?.[0] ?? null); setResult(null); }} />
              </label> : kind === "URL" ? <label className="case-label">URL
                <input className="assessment-input" type="url" value={input} maxLength={2048} placeholder="https://example.org/"
                  onChange={event => { setInput(event.target.value); setResult(null); }} />
              </label> : <label className="case-label">Text to screen
                <textarea rows={8} className="assessment-input" value={input} maxLength={textLimit}
                  onChange={event => { setInput(event.target.value); setResult(null); }} />
              </label>}
              {kind === "URL" && <p className="context">Checks the address format locally. It does not visit the website or judge page content.</p>}
              {upload && <p className="context">Up to 5 MB. PDFs must have selectable text and at most 20 pages. Screening examines up to 100,000 characters.</p>}
              <div className="workspace-actions">
                <button className="reset" disabled={upload ? !file : !input.trim()}>{busy ? "Working…" : "Run screening"}</button>
                {kind === "Text" && <button type="button" className="reset" onClick={() => { setInput(example); setResult(null); setError(""); }}>Load fictional text</button>}
              </div>
            </fieldset>
            {error && <p role="alert" className="intake-error">{error}</p>}
          </form>
          <section className="panel score" aria-labelledby="screening-results">
            <h2 id="screening-results">Screening results</h2>
            {result ? <>
              <div className="reading" aria-live="polite"><strong>{result.score}<span>/100</span></strong><span className="severity">Illustrative</span></div>
              <p>The score sums the weights of triggered indicators. A match does not establish an attack or confirm that content is unsafe.</p>
              {result.findings.length ? <ol className="mitigations screening-findings">{result.findings.map(item => (
                <li key={item.label}><strong>{item.label}</strong> <span className="weight">+{item.weight} · {item.count} found</span><p>{item.mitigation}</p></li>
              ))}</ol> : <p className="context">No configured indicators matched.</p>}
              <h3>{result.sector} guidance</h3>
              <p>{sectorAdvice[result.sector]}</p>
              <button className="reset" type="button" disabled={busy} onClick={() => exportReport(result)}><Download aria-hidden="true" /> Download PDF report</button>
            </> : <p>Choose an input and run screening to see the indicators and mitigation priorities.</p>}
          </section>
        </div>
      </main>
      <footer className="container footer">Rules-based screening · Raw input is excluded from exported reports</footer>
    </>
  );
}
