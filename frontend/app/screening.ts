const textRules = [
  {
    label: "Email address exposure", weight: 25,
    pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    mitigation: "Replace published individual addresses with a monitored role address where appropriate.",
  },
  {
    label: "Telephone number exposure", weight: 20,
    pattern: /(?:\+\d{1,3}[ .-]?)?(?:\(\d{2,4}\)|\b\d{2,4})[ .-]\d{2,4}[ .-]\d{3,5}\b/g,
    mitigation: "Publish an official contact number and use it for independent verification.",
  },
  {
    label: "Sensitive workflow references", weight: 25,
    pattern: /\b(?:payment (?:approval|instruction)|wire transfer|bank details|account reset|password reset|payroll|invoice approval)\b/gi,
    mitigation: "Review whether the material needs to disclose internal steps. Require independent confirmation for sensitive requests.",
  },
  {
    label: "Staff or role references", weight: 15,
    pattern: /\b(?:chief \w+ officer|vice president|head of [a-z]+|finance manager|system administrator|on-call engineer)\b/gi,
    mitigation: "Publish roles only when needed and keep internal escalation details in trusted channels.",
  },
  {
    label: "Schedule or location references", weight: 15,
    pattern: /\b(?:travel itinerary|office address|home address|out of office|working remotely|arrival time|departure time)\b/gi,
    mitigation: "Remove unnecessary personal schedules and location details from public material.",
  },
] as const;

const urlRules = [
  { label: "Unencrypted protocol", weight: 30, mitigation: "Use HTTPS and confirm the expected host independently." },
  { label: "Embedded account information", weight: 25, mitigation: "Avoid links containing embedded credentials or user information." },
  { label: "Numeric host", weight: 20, mitigation: "Confirm the official hostname before relying on a numeric address." },
  { label: "Internationalized hostname", weight: 15, mitigation: "Compare the hostname to the expected official spelling." },
  { label: "Explicit nonstandard port", weight: 10, mitigation: "Verify that the port is expected before opening the address." },
] as const;

export const sectorAdvice = {
  General: "Confirm unusual requests through a known channel and give staff one place to report suspicious activity.",
  Finance: "Use a second approver and verify payment changes using a contact from the existing supplier record.",
  Education: "Verify administrative requests via the campus directory and limit published student and staff contact details.",
  IT: "Verify recovery requests through approved help-desk procedures and review phishing-resistant MFA coverage.",
} as const;

export type Sector = keyof typeof sectorAdvice;
export type IntakeKind = "Text" | "CSV" | "PDF" | "URL";
export interface Finding { label: string; weight: number; count: number; mitigation: string }
export interface Analysis { kind: IntakeKind; findings: Finding[]; score: number; sector: Sector }

export function analyze(input: string, kind: IntakeKind, sector: Sector): Analysis {
  let findings: Finding[];
  if (kind === "URL") {
    let url: URL;
    try { url = new URL(input.trim()); } catch { throw new Error("Enter a complete HTTP or HTTPS URL."); }
    if (!["https:", "http:"].includes(url.protocol) || !url.hostname) throw new Error("Enter a complete HTTP or HTTPS URL.");
    const signals = [
      url.protocol === "http:",
      Boolean(url.username || url.password),
      /^\d+\.\d+\.\d+\.\d+$/.test(url.hostname) || url.hostname.startsWith("["),
      url.hostname.split(".").some(label => label.startsWith("xn--")),
      Boolean(url.port),
    ];
    findings = urlRules.flatMap((rule, index) => signals[index] ? [{ ...rule, count: 1 }] : []);
  } else {
    findings = textRules.flatMap(({ label, weight, pattern, mitigation }) => {
      const count = [...input.matchAll(pattern)].length;
      return count ? [{ label, weight, mitigation, count }] : [];
    });
  }
  findings.sort((first, second) => second.weight - first.weight);
  return { kind, findings, score: findings.reduce((sum, item) => sum + item.weight, 0), sector };
}

export function screeningReport(result: Analysis): string {
  return [
    "CYBER RISK INTELLIGENCE | DEFENSIVE SCREENING",
    `Input: ${result.kind} | Sector: ${result.sector}`,
    `Exposure indicators: ${result.score}/100`,
    "Weights are illustrative. This score does not establish whether a link, message, or organization is safe.",
    "",
    "FINDINGS AND MITIGATIONS",
    ...(result.findings.length ? result.findings.flatMap(finding => [
      `${finding.label} (+${finding.weight}; ${finding.count} match(es))`,
      finding.mitigation,
      "",
    ]) : ["No configured indicators matched.", ""]),
    "SECTOR GUIDANCE",
    sectorAdvice[result.sector],
  ].join("\n");
}
