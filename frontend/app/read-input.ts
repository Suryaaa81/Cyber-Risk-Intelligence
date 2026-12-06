import type { IntakeKind } from "./screening";

export const textLimit = 100_000;
const maxFileSize = 5 * 1024 * 1024;

export async function readInput(file: File, kind: Extract<IntakeKind, "CSV" | "PDF">): Promise<string> {
  if (file.size > maxFileSize) throw new Error("Choose a file smaller than 5 MB.");

  if (kind === "CSV") {
    if (!file.name.toLowerCase().endsWith(".csv")) throw new Error("Choose a CSV file.");
    const { default: Papa } = await import("papaparse");
    const parsed = Papa.parse<string[]>(await file.text(), { skipEmptyLines: "greedy", delimiter: "," });
    if (parsed.errors.length) throw new Error("The CSV could not be read. Check for unclosed quotes or invalid rows.");
    return parsed.data.map(row => row.join(" ")).join("\n").slice(0, textLimit);
  }

  if (!file.name.toLowerCase().endsWith(".pdf")) throw new Error("Choose a PDF file.");
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({ data: await file.arrayBuffer(), disableFontFace: true });
  try {
    const document = await task.promise;
    if (document.numPages > 20) throw new Error("Choose a PDF with 20 pages or fewer.");
    const pages: string[] = [];
    for (let page = 1; page <= document.numPages; page++) {
      const content = await (await document.getPage(page)).getTextContent();
      pages.push(content.items.flatMap(item => "str" in item ? [item.str + (item.hasEOL ? "\n" : " ")] : []).join(""));
      if (pages.join("").length >= textLimit) break;
    }
    const text = pages.join("\n").trim().slice(0, textLimit);
    if (!text) throw new Error("This PDF has no selectable text. Paste the text or choose a text-based PDF.");
    return text;
  } finally {
    await task.destroy();
  }
}
