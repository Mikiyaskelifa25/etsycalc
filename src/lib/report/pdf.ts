/**
 * Client-side report utilities: clipboard text and a PDF export generated
 * with jsPDF (lazy-loaded so it never slows down the initial page).
 */
import { site } from "@/config/site";
import type { ReportPayload, ReportRow } from "@/types/calculator";

export type { ReportPayload, ReportRow };

export function buildCopyText(payload: ReportPayload): string {
  const lines: string[] = [];
  lines.push(`${payload.calculatorName} — ${site.name}`);
  lines.push(`Generated ${payload.generatedAt} · Fee dataset v${payload.feeDataVersion}`);
  lines.push("");
  lines.push("INPUTS");
  for (const row of payload.inputs) lines.push(`${row.label}: ${row.value}`);
  lines.push("");
  lines.push("RESULTS");
  for (const row of payload.results) lines.push(`${row.label}: ${row.value}`);
  lines.push("");
  lines.push(payload.disclaimer);
  return lines.join("\n");
}

/** Dynamically import jsPDF so it is only fetched when a report is requested. */
export async function downloadPdfReport(payload: ReportPayload): Promise<boolean> {
  try {
    const { jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFillColor(22, 134, 91);
    doc.rect(0, 0, pageWidth, 64, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text(site.name, 40, 30);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(payload.calculatorName, 40, 48);

    doc.setTextColor(23, 43, 58);
    doc.setFontSize(9);
    doc.text(
      `Generated ${payload.generatedAt} · Fee dataset v${payload.feeDataVersion}`,
      40,
      84,
    );

    autoTable(doc, {
      startY: 96,
      head: [["Input", "Value"]],
      body: payload.inputs.map((r) => [r.label, r.value]),
      theme: "grid",
      headStyles: { fillColor: [22, 134, 91] },
      styles: { fontSize: 8, cellPadding: 3 },
      columnStyles: { 0: { cellWidth: 220 } },
      margin: { left: 40, right: 40 },
    });

    type WithLastAutoTable = { lastAutoTable?: { finalY: number } };
    const afterInputs = (doc as unknown as WithLastAutoTable).lastAutoTable?.finalY ?? 200;

    autoTable(doc, {
      startY: afterInputs + 24,
      head: [["Result", "Value"]],
      body: payload.results.map((r) => [r.label, r.value]),
      theme: "grid",
      headStyles: { fillColor: [23, 43, 58] },
      styles: { fontSize: 8, cellPadding: 3 },
      columnStyles: { 0: { cellWidth: 220 } },
      margin: { left: 40, right: 40 },
    });

    const afterResults = (doc as unknown as WithLastAutoTable).lastAutoTable?.finalY ?? 400;
    doc.setFontSize(7.5);
    doc.setTextColor(110, 120, 128);
    const disclaimer = doc.splitTextToSize(payload.disclaimer, pageWidth - 80);
    doc.text(disclaimer, 40, afterResults + 28);

    doc.save(`etsycalc-${payload.calculator}-report.pdf`);
    return true;
  } catch (error) {
    console.error("PDF generation failed", error);
    return false;
  }
}
