"use client";

import { useState } from "react";
import { ClipboardCheck, Download, FolderOpen, Save, ShieldCheck } from "lucide-react";
import { assessmentReport, checks, controlStates, createAssessment, readAssessment, scoreExposures } from "../exposure";
import type { Assessment, ControlState } from "../exposure";

const draftKey = "cyber-risk-assessment-v1";

export default function AssessmentWorkspace() {
  const [assessment, setAssessment] = useState(createAssessment);
  const [message, setMessage] = useState("");
  const [savedVersion, setSavedVersion] = useState<string | null>(null);
  const reviewed = assessment.controls.filter(control => control.status !== "Unreviewed").length;
  const gaps = assessment.controls.flatMap((control, index) => control.status === "Gap found" ? [index] : []);
  const score = scoreExposures(gaps);

  function changeControl(index: number, change: Partial<Assessment["controls"][number]>) {
    setMessage("");
    setAssessment(current => ({
      ...current,
      controls: current.controls.map((item, position) => position === index ? { ...item, ...change } : item),
    }));
  }

  function save() {
    try {
      const existing = localStorage.getItem(draftKey);
      const next = JSON.stringify(assessment);
      if (existing && existing !== savedVersion && existing !== next &&
        !window.confirm("Replace the draft saved in this browser?")) return;
      localStorage.setItem(draftKey, next);
      setSavedVersion(next);
      setMessage("Draft saved in this browser.");
    } catch {
      setMessage("Draft could not be saved. You can download the report instead.");
    }
  }

  function restore() {
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) {
        setMessage("No saved draft in this browser.");
        return;
      }
      const saved = readAssessment(raw);
      if (JSON.stringify(saved) !== JSON.stringify(assessment) &&
        JSON.stringify(createAssessment()) !== JSON.stringify(assessment) &&
        !window.confirm("Replace this assessment with your saved draft?")) return;
      setAssessment(saved);
      setSavedVersion(raw);
      setMessage("Saved draft restored.");
    } catch {
      setMessage("The saved draft could not be read.");
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([assessmentReport(assessment)], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "cyber-risk-exposure-review.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Assessment report downloaded.");
  }

  return (
    <div className="dashboard">
      <section className="panel" aria-labelledby="assessment-title">
        <h2 id="assessment-title"><ClipboardCheck aria-hidden="true" /> Control assessment</h2>
        <label className="case-label">Assessment name
          <input className="assessment-input" maxLength={80} placeholder="e.g. Finance controls review" value={assessment.name}
            onChange={event => { setAssessment({ ...assessment, name: event.target.value }); setMessage(""); }} />
        </label>
        <p className="context">Review each control and record any relevant evidence. Drafts stay in this browser.</p>
        {checks.map((check, index) => (
          <fieldset className="control" key={check.control}>
            <legend>{check.control} <span className="weight">+{check.weight}</span></legend>
            <label className="case-label">Status
              <select value={assessment.controls[index].status}
                onChange={event => changeControl(index, { status: event.target.value as ControlState })}>
                {controlStates.map(state => <option key={state}>{state}</option>)}
              </select>
            </label>
            <label className="case-label">Evidence or notes
              <textarea className="assessment-input" rows={2} maxLength={500} value={assessment.controls[index].evidence}
                onChange={event => changeControl(index, { evidence: event.target.value })} />
            </label>
          </fieldset>
        ))}
      </section>
      <div className="results">
        <section className="panel score" aria-labelledby="assessment-score">
          <h2 id="assessment-score"><ShieldCheck aria-hidden="true" /> Assessment results</h2>
          <div aria-live="polite">
            <p>{reviewed}/{checks.length} controls reviewed</p>
            {reviewed > 0 && <div className="reading"><strong>{score}<span>/100</span></strong>
              <span className="severity">{reviewed < checks.length ? "Provisional" : "All controls reviewed"}</span></div>}
          </div>
          <p>The score adds the weights of known gaps. Unreviewed controls are excluded, so a partial score can understate exposure.</p>
        </section>
        <section className="panel" aria-labelledby="assessment-next">
          <h2 id="assessment-next"><ClipboardCheck aria-hidden="true" /> Mitigation priorities</h2>
          {gaps.length ? <ol className="mitigations">{gaps.map(index => (
            <li key={index}><strong>{checks[index].control}</strong><p>{checks[index].action}</p></li>
          ))}</ol> : <p>No gaps recorded.</p>}
        </section>
        <section className="panel" aria-labelledby="assessment-actions">
          <h2 id="assessment-actions">Draft and report</h2>
          <div className="workspace-actions">
            <button className="reset" type="button" onClick={save}><Save aria-hidden="true" /> Save draft</button>
            <button className="reset" type="button" onClick={restore}><FolderOpen aria-hidden="true" /> Restore draft</button>
            <button className="reset" type="button" disabled={reviewed === 0} onClick={download}><Download aria-hidden="true" /> Download report</button>
          </div>
          <p role="status" className="save-status">{message}</p>
        </section>
      </div>
    </div>
  );
}
