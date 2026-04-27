import { Document, Packer, Paragraph, TextRun, AlignmentType, Footer, PageNumber } from "docx";
import { generaTestoContratto } from '../../lib/generaTestoContratto'

export async function POST(req) {
  const { formato, dati, tipo } = await req.json();

  const testo = generaTestoContratto(dati, tipo);
  const articoli = testo.split("\n\n").filter(Boolean);

  const isBollo = formato === "bollo";
  const font = isBollo ? "Courier New" : "Times New Roman";
  const margins = isBollo
    ? { top: 1440, bottom: 1440, left: 1700, right: 1134 }
    : { top: 1440, bottom: 1440, left: 1440, right: 1440 };

  // Interlinea 1.5 per entrambi i formati (240 = singola, 360 = 1.5, 480 = doppia)
  const lineSpacing = 360;

  const children = [];

  articoli.forEach((articolo, artIdx) => {
    const righe = articolo.split("\n");

    righe.forEach((riga) => {
      if (!riga.trim()) {
        // Riga vuota: paragrafo di spaziatura
        children.push(
          new Paragraph({
            children: [new TextRun({ text: " ", size: 20, font })],
            spacing: { line: lineSpacing },
          })
        );
        return;
      }

      const isIntestazione = artIdx === 0;
      const isTitoloRiga =
        riga.startsWith("CONTRATTO PRELIMINARE") ||
        riga.startsWith("Art.") ||
        riga.startsWith("Tra i signori") === false && artIdx === 0 && !riga.startsWith("e\n");

      const boldRiga =
        riga.startsWith("CONTRATTO PRELIMINARE") ||
        riga.startsWith("Art.") ||
        riga.startsWith("LETTO, CONFERMATO");

      const centrata =
        riga.startsWith("CONTRATTO PRELIMINARE") ||
        riga.startsWith("LETTO, CONFERMATO") ||
        riga.startsWith("F.to") ||
        riga.startsWith("............");

      children.push(
        new Paragraph({
          alignment: centrata ? AlignmentType.CENTER : AlignmentType.JUSTIFIED,
          spacing: { line: lineSpacing },
          children: [
            new TextRun({
              text: riga,
              bold: boldRiga,
              size: 20,
              font,
            }),
          ],
        })
      );
    });

    // Riga vuota tra articoli
    if (artIdx < articoli.length - 1) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: " ", size: 20, font })],
          spacing: { line: lineSpacing },
        })
      );
    }
  });

  const doc = new Document({
    sections: [
      {
        properties: { page: { margin: margins } },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: [
                      "Pagina ",
                      PageNumber.CURRENT,
                      " di ",
                      PageNumber.TOTAL_PAGES,
                    ],
                    font,
                    size: 18,
                  }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return new Response(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": 'attachment; filename="Preliminare.docx"',
    },
  });
}