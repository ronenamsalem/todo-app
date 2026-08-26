import ExcelJS from 'exceljs';
import { downloadBlob } from './download';
import { formatDueDate, formatDate, todayDateString } from './date';

const PRIORITY_LABEL = { high: 'גבוהה', medium: 'בינונית', low: 'נמוכה' };

export async function exportToExcel(tasks) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('משימות', { views: [{ rightToLeft: true }] });

  sheet.columns = [
    { header: '#', key: 'idx', width: 5 },
    { header: 'לקוח', key: 'client', width: 18 },
    { header: 'נושא', key: 'title', width: 34 },
    { header: 'עדיפות', key: 'priority', width: 12 },
    { header: 'תאריך יעד', key: 'dueDate', width: 14 },
    { header: 'עודכן', key: 'updatedAt', width: 18 },
    { header: 'היסטוריית התקדמות', key: 'progress', width: 60 },
  ];

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } };
  headerRow.alignment = { horizontal: 'right', vertical: 'middle' };

  tasks.forEach((t, i) => {
    const entries = [...(t.progressLog || [])].sort((a, b) => a.date.localeCompare(b.date));
    const progressText = entries.length
      ? entries.map((e) => `${formatDueDate(e.date)}: ${e.text}`).join('\n')
      : '—';

    const row = sheet.addRow({
      idx: i + 1,
      client: t.client || '',
      title: t.title,
      priority: PRIORITY_LABEL[t.priority] || t.priority,
      dueDate: t.dueDate ? formatDueDate(t.dueDate) : '',
      updatedAt: formatDate(t.updatedAt),
      progress: progressText,
    });
    row.alignment = { wrapText: true, vertical: 'top', horizontal: 'right' };
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  downloadBlob(blob, `סיכום-משימות-${todayDateString()}.xlsx`);
}
