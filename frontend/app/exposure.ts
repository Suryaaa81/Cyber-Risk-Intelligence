export const checks = [
  { title: "Shared approval duties", weight: 25, reason: "A single approval step leaves fewer opportunities to catch mistakes.", action: "Require a second approver for sensitive requests." },
  { title: "Unverified contact changes", weight: 25, reason: "Contact changes can be accepted before they are independently verified.", action: "Verify contact changes using a known directory number." },
  { title: "Excessive public staff detail", weight: 20, reason: "Published staff details can give misleading requests more credibility.", action: "Review public profiles and remove unnecessary internal details." },
  { title: "Missing reporting channel", weight: 15, reason: "Staff may delay reporting when the escalation path is unclear.", action: "Publish a reporting channel and rehearse how to use it." },
  { title: "Inconsistent MFA coverage", weight: 15, reason: "Some accounts rely on a password alone.", action: "Require phishing-resistant MFA for accounts with sensitive access." },
] as const;

export const cases = [
  { id: "finance", name: "Finance team", context: "A fictional finance team reviewing its approval and contact verification procedures.", exposures: [0, 1, 2] },
  { id: "support", name: "Support desk", context: "A fictional support team reviewing public information and incident reporting.", exposures: [2, 3] },
  { id: "it", name: "IT operations", context: "A fictional IT team reviewing account protection and reporting.", exposures: [3, 4] },
] as const;

export function scoreExposures(exposures: readonly number[]) {
  return checks.reduce((total, check, index) => exposures.includes(index) ? total + check.weight : total, 0);
}
