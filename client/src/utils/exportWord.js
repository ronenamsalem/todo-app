import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ShadingType,
  AlignmentType,
  PageOrientation,
} from 'docx';
import { downloadBlob } from './download';
import { formatDueDate, formatDate, todayDateString } from './date';

const RTL = true;
const FONT = 'Segoe UI';

const PRIORITY_LABEL = { high: 'גבוהה', medium: 'בינונית', low: 'נמוכה' };
const PRIORITY_COLOR = { high: '991B1B', medium: '92400E', low: '075985' };

const cellP = (text, opts = {}) =>
  new Paragraph({
    bidirectional: RTL,
    alignment: AlignmentType.RIGHT,
    spacing: { after: 40 },
    children: [new TextRun({ text: text || '', font: FONT, size: 18, rightToLeft: true, ...opts })],
  });

const headerCell = (text, width) =>
  new TableCell({
    width: { size: width, type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, fill: '2563EB' },
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    children: [cellP(text, { bold: true, color: 'FFFFFF', size: 18 })],
  });

const dataCell = (children, width) =>
  new TableCell({
    width: { size: width, type: WidthType.DXA },
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    children,
  });

const progressCellParagraphs = (progressLog) => {
  const entries = [...(progressLog || [])].sort((a, b) => a.date.localeCompare(b.date));
  if (entries.length === 0) return [cellP('—', { color: '8790AC' })];
  return entries.map((e) =>
    cellP(`${formatDueDate(e.date)}: ${e.text}`, { size: 17 })
  );
};

export async function exportToWord(tasks) {
  const widths = [500, 1300, 3000, 1300, 1500, 1500, 2500];

  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      headerCell('#', widths[0]),
      headerCell('לקוח', widths[1]),
      headerCell('נושא', widths[2]),
      headerCell('עדיפות', widths[3]),
      headerCell('תאריך יעד', widths[4]),
      headerCell('עודכן', widths[5]),
      headerCell('היסטוריית התקדמות', widths[6]),
    ],
  });

  const rows = tasks.map(
    (t, i) =>
      new TableRow({
        children: [
          dataCell([cellP(String(i + 1))], widths[0]),
          dataCell([cellP(t.client || '—')], widths[1]),
          dataCell([cellP(t.title)], widths[2]),
          dataCell([cellP(PRIORITY_LABEL[t.priority], { color: PRIORITY_COLOR[t.priority], bold: true })], widths[3]),
          dataCell([cellP(t.dueDate ? formatDueDate(t.dueDate) : '—')], widths[4]),
          dataCell([cellP(formatDate(t.updatedAt))], widths[5]),
          dataCell(progressCellParagraphs(t.progressLog), widths[6]),
        ],
      })
  );

  const table = new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    visuallyRightToLeft: true, // בלי זה, סדר העמודות עצמו נשאר משמאל-לימין למרות שהטקסט מיושר לימין
    rows: [headerRow, ...rows],
  });

  const todayStr = formatDueDate(todayDateString());

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE },
            margin: { top: 900, bottom: 900, left: 900, right: 900 },
          },
        },
        children: [
          new Paragraph({
            bidirectional: RTL,
            alignment: AlignmentType.RIGHT,
            spacing: { after: 60 },
            children: [new TextRun({ text: 'סיכום מעקב משימות', font: FONT, size: 40, bold: true, rightToLeft: true })],
          }),
          new Paragraph({
            bidirectional: RTL,
            alignment: AlignmentType.RIGHT,
            spacing: { after: 220 },
            children: [
              new TextRun({
                text: `נכון לתאריך ${todayStr} · ${tasks.length} משימות`,
                font: FONT,
                size: 21,
                color: '5C6480',
                rightToLeft: true,
              }),
            ],
          }),
          table,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, `סיכום-משימות-${todayDateString()}.docx`);
}
