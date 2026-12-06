export async function downloadPdf(report: string, filename: string) {
  const { jsPDF } = await import("jspdf");
  const document = new jsPDF({ unit: "mm", format: "a4" });
  document.setFontSize(11);
  const lines: string[] = document.splitTextToSize(report.replaceAll("—", "-"), 174);
  let y = 18;
  for (const line of lines) {
    if (y > 278) {
      document.addPage();
      y = 18;
    }
    document.text(line, 18, y);
    y += 5;
  }
  document.save(filename);
}
