import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";
import { jsPDF } from "jspdf";
import FileSaver from "file-saver";
import { OutputFormat } from "../types";

export const generateAndSaveFile = async (
  filename: string, 
  content: string, 
  format: OutputFormat
): Promise<void> => {
  const baseName = filename.replace(/\.srt$/i, '');

  if (format === OutputFormat.DOCX) {
    await createDocx(baseName, content);
  } else {
    createPdf(baseName, content);
  }
};

const createDocx = async (baseName: string, content: string) => {
  // Split content into paragraphs by double newlines for DOCX structure
  const paragraphs = content.split('\n\n').map(text => {
    return new Paragraph({
      children: [
        new TextRun({
          text: text.trim(),
          size: 24, // 12pt
          font: "Calibri"
        }),
      ],
      spacing: {
        after: 200, // Space after paragraph
      }
    });
  });

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: baseName,
            heading: HeadingLevel.HEADING_1,
            spacing: { after: 400 }
          }),
          ...paragraphs
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  // Handle potential default export vs named export mismatch for file-saver
  const save = (FileSaver as any).saveAs || FileSaver;
  save(blob, `${baseName}.docx`);
};

const createPdf = (baseName: string, content: string) => {
  const doc = new jsPDF();
  
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(baseName, 20, 20);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);

  const splitText = doc.splitTextToSize(content, 170); // 170mm width (A4 is ~210mm)
  
  let y = 35;
  const pageHeight = doc.internal.pageSize.height;
  const margin = 20;

  for (let i = 0; i < splitText.length; i++) {
    if (y > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.text(splitText[i], margin, y);
    y += 7; // Line height
  }

  doc.save(`${baseName}.pdf`);
};