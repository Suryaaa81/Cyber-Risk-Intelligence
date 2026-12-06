export const checks = [
  { title: "Single-person approvals", control: "Dual approval for sensitive requests", weight: 25, reason: "A single approval step leaves fewer opportunities to catch mistakes.", action: "Require a second approver for sensitive requests." },
  { title: "Unverified contact changes", control: "Independent contact verification", weight: 25, reason: "Contact changes can be accepted before they are independently verified.", action: "Verify contact changes using a known directory number." },
  { title: "Excessive public staff detail", control: "Public profile review", weight: 20, reason: "Published staff details can give misleading requests more credibility.", action: "Review public profiles and remove unnecessary internal details." },
  { title: "Missing reporting channel", control: "Incident reporting channel", weight: 15, reason: "Staff may delay reporting when the escalation path is unclear.", action: "Publish a reporting channel and rehearse how to use it." },
  { title: "Inconsistent MFA coverage", control: "Phishing-resistant MFA coverage", weight: 15, reason: "Some accounts rely on a password alone.", action: "Require phishing-resistant MFA for accounts with sensitive access." },
] as const;

export const cases = [
  { id: "finance", name: "Finance team", context: "A fictional finance team reviewing its approval and contact verification procedures.", exposures: [0, 1, 2] },
  { id: "support", name: "Support desk", context: "A fictional support team reviewing public information and incident reporting.", exposures: [2, 3] },
  { id: "it", name: "IT operations", context: "A fictional IT team reviewing account protection and reporting.", exposures: [3, 4] },
] as const;

export function scoreExposures(exposures: readonly number[]) {
  return checks.reduce((total, check, index) => exposures.includes(index) ? total + check.weight : total, 0);
}
export const controlStates = ["Unreviewed", "In place", "Gap found"] as const;
export type ControlState = typeof controlStates[number];

export interface Assessment {
  name: string;
  controls: { status: ControlState; evidence: string }[];
}

export function createAssessment(): Assessment {
  return { name: "", controls: checks.map(() => ({ status: "Unreviewed", evidence: "" })) };
}

export function readAssessment(raw: string): Assessment {
  const saved = JSON.parse(raw);
  if (!saved || typeof saved.name !== "string" || saved.name.length > 80 ||
    !Array.isArray(saved.controls) || saved.controls.length !== checks.length ||
    !saved.controls.every((item: Assessment["controls"][number]) => item &&
      controlStates.includes(item.status) && typeof item.evidence === "string" && item.evidence.length <= 500)) {
    throw new Error("The saved draft could not be read.");
  }
  return saved;
}

export function assessmentReport(assessment: Assessment) {
  const gaps = assessment.controls.flatMap((item, index) => item.status === "Gap found" ? [index] : []);
  const reviewed = assessment.controls.filter(item => item.status !== "Unreviewed").length;
  return [
    "CYBER RISK INTELLIGENCE | EXPOSURE REVIEW",
    assessment.name.trim() || "Untitled assessment",
    `Reviewed: ${reviewed}/${checks.length}`,
    `Known exposure: ${scoreExposures(gaps)}/100${reviewed < checks.length ? " (provisional)" : ""}`,
    "Weights are illustrative. This score measures identified checklist gaps.",
    "",
    "CONTROL RESULTS",
    ...checks.flatMap((check, index) => {
      const control = assessment.controls[index];
      return [
        `${index + 1}. ${check.control} — ${control.status}`,
        `   Evidence: ${control.evidence.trim() || "None recorded"}`,
      ];
    }),
    "",
    "PRIORITIZED MITIGATIONS",
    ...(gaps.length ? gaps.map((index, rank) => `${rank + 1}. ${checks[index].action} (+${checks[index].weight} impact)`) : ["No gaps recorded."]),
    "",
  ].join("\n");
}
