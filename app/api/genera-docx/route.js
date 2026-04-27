import { Document, Packer, Paragraph, TextRun, AlignmentType, Footer, PageNumber } from "docx";
import { generaTestoContratto } from '../../lib/generaTestoContratto'

export async function POST(req) {
  const { formato, dati, tipo } = await req.json();

  const testo = generaTestoContratto(dati, tipo);
  const paragrafi = testo.split("\n\n").filter(Boolean);

  const isBollo = formato === "bollo";
  const font = isBollo ? "Courier New" : "Times New Roman";
  const margins = isBollo
    ? { top: 1440, bottom: 1440, left: 1700, right: 1134 }
    : { top: 1440, bottom: 1440, left: 1440, right: 1440 };
  const lineSpacing = isBollo ? 480 : 360;

  const children = paragrafi.map((par, idx) => {
    if (idx === 0) {
      return new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { line: lineSpacing },
        children: [new TextRun({ text: par, bold: true, size: 20, font })],
      });
    }
    return new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { line: lineSpacing },
      children: [new TextRun({ text: par, size: 20, font })],
    });
  });

  const doc = new Document({
    sections: [{
      properties: { page: { margin: margins } },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ children: ["Pagina ", PageNumber.CURRENT, " di ", PageNumber.TOTAL_PAGES], font, size: 18 }),
              ],
            }),
          ],
        }),
      },
      children,
    }],
  });

  const buffer = await Packer.toBuffer(doc);
  return new Response(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": 'attachment; filename="Preliminare.docx"',
    },
  });
}
