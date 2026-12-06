"use client";

import { useState } from "react";
import Link from "next/link";
import AssessmentWorkspace from "./assessment";
import { ArrowUpRight, ClipboardCheck, FileText, RotateCcw, ShieldCheck } from "lucide-react";
import { cases, checks, scoreExposures } from "../exposure";

export default function Review({ initialMode = "demo" }: { initialMode?: "demo" | "assessment" }) {
  const [mode, setMode] = useState<"demo" | "assessment">(initialMode);
  const [caseIndex, setCaseIndex] = useState(0);
  const selected = cases[caseIndex];
  const [exposures, setExposures] = useState<number[]>([...cases[0].exposures]);
  const score = scoreExposures(exposures);
  const severity = score >= 60 ? "High" : score >= 30 ? "Moderate" : "Low";
  const mitigations = checks.filter((_, index) => exposures.includes(index));

  function chooseCase(index: number) {
    setCaseIndex(index);
    setExposures([...cases[index].exposures]);
  }

  return (
    <>
      <header className="top">
        <div className="container bar">
          <div className="brand"><ShieldCheck aria-hidden="true" /> Cyber Risk Intelligence</div>
          <a href="https://github.com/Suryaaa81/Cyber-Risk-Intelligence">Source <ArrowUpRight aria-hidden="true" /></a>
        </div>
      </header>
      <main className="container">
        <div className="intro">
          <p className="label">Defensive control assessment</p>
          <h1>Exposure review</h1>
          <p>Review a fictional case or assess your own controls, record evidence, and prioritize mitigations.</p>
        </div>
        <div className="mode-switch" role="group" aria-label="Review mode">
          <button type="button" aria-pressed={mode === "demo"} onClick={() => setMode("demo")}>Sample cases</button>
          <button type="button" aria-pressed={mode === "assessment"} onClick={() => setMode("assessment")}>Custom assessment</button>
          <Link href="/screen">Screen content <ArrowUpRight aria-hidden="true" /></Link>
        </div>
        <div hidden={mode !== "assessment"}><AssessmentWorkspace /></div>
        <div className="dashboard" hidden={mode !== "demo"}>
          <section className="panel" aria-labelledby="case-title">
            <h2 id="case-title"><FileText aria-hidden="true" /> Case review</h2>
            <label className="case-label">Sample case
              <select value={caseIndex} onChange={event => chooseCase(Number(event.target.value))}>
                {cases.map((item, index) => <option key={item.id} value={index}>{item.name}</option>)}
              </select>
            </label>
            <p className="context">{selected.context}</p>
            <fieldset>
              <legend>Exposure factors</legend>
              {checks.map((check, index) => (
                <label className="check" key={check.title}>
                  <input type="checkbox" checked={exposures.includes(index)} onChange={event => {
                    const enabled = event.target.checked;
                    setExposures(current => enabled ? [...current, index] : current.filter(value => value !== index));
                  }} />
                  <span><strong>{check.title}</strong><small>{check.reason}</small></span>
                  <span className="weight">+{check.weight}</span>
                </label>
              ))}
            </fieldset>
            <button type="button" className="reset" onClick={() => chooseCase(caseIndex)}><RotateCcw aria-hidden="true" /> Reset case</button>
          </section>
          <div className="results">
            <section className="panel score" aria-labelledby="score-title">
              <h2 id="score-title"><ShieldCheck aria-hidden="true" /> Exposure score</h2>
              <div className="reading" aria-live="polite">
                <strong>{score}<span>/100</span></strong>
                <span className={`severity ${severity.toLowerCase()}`}>{severity}</span>
              </div>
              <meter aria-label="Exposure score" min={0} max={100} low={30} high={60} optimum={0} value={score} />
              <p>Sum of the selected weights. Low 0–29, moderate 30–59, high 60–100. The weights are illustrative and do not estimate attack probability.</p>
            </section>
            <section className="panel" aria-labelledby="mitigation-title">
              <h2 id="mitigation-title"><ClipboardCheck aria-hidden="true" /> Mitigation priorities</h2>
              {mitigations.length ? <ol className="mitigations">{mitigations.map(check => (
                <li key={check.title}><div><strong>{check.title}</strong><p>{check.action}</p></div></li>
              ))}</ol> : <p className="empty">No factors selected. This checklist covers only the five controls shown.</p>}
            </section>
          </div>
        </div>
      </main>
      <footer className="container footer">Runs in your browser</footer>
    </>
  );
}
