import { useState } from 'react';
import TaskTableRow from './TaskTableRow';
import { styles } from '../styles';
import { exportToWord } from '../utils/exportWord';
import { exportToExcel } from '../utils/exportExcel';

const COLUMNS = [
  { field: 'client', label: 'לקוח' },
  { field: 'alphabetical', label: 'נושא' },
  { field: 'priority', label: 'עדיפות' },
  { field: 'dueDate', label: 'תאריך יעד' },
  { field: 'updatedAt', label: 'עודכן' },
];

function TaskTable({
  tasks,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  sortBy,
  sortDir,
  onSortClick,
  onToggle,
  onSave,
  onDelete,
  onBulkComplete,
  onBulkDelete,
}) {
  const allSelected = tasks.length > 0 && tasks.every((t) => selectedIds.has(t.id));
  const sortIndicator = (field) => (sortBy === field ? (sortDir === 'asc' ? ' ▲' : ' ▼') : '');
  const [isExporting, setIsExporting] = useState(false);

  // מייצא בדיוק את tasks - כלומר בדיוק מה שמסונן/ממויין כרגע בטבלה
  const handleExport = async (exportFn) => {
    setIsExporting(true);
    try {
      await exportFn(tasks);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div>
      {tasks.length > 0 && (
        <div style={styles.exportBar}>
          <button onClick={() => handleExport(exportToWord)} disabled={isExporting} style={styles.exportBtn}>
            📄 ייצוא ל-Word
          </button>
          <button onClick={() => handleExport(exportToExcel)} disabled={isExporting} style={styles.exportBtn}>
            📊 ייצוא ל-Excel
          </button>
        </div>
      )}

      {selectedIds.size > 0 && (
        <div style={styles.bulkBar}>
          <span>נבחרו {selectedIds.size}</span>
          <button onClick={onBulkComplete} style={styles.bulkActionBtn}>
            סמן כהושלמו
          </button>
          <button onClick={onBulkDelete} style={styles.bulkDeleteBtn}>
            מחק נבחרים
          </button>
        </div>
      )}

      {tasks.length === 0 ? (
        <p style={styles.emptyState}>לא נמצאו משימות מתאימות 🎈</p>
      ) : (
        <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>
                <input type="checkbox" checked={allSelected} onChange={onToggleSelectAll} style={styles.checkbox} />
              </th>
              <th style={styles.th}>הושלם</th>
              {COLUMNS.map((col) => (
                <th key={col.field} style={styles.thSortable} onClick={() => onSortClick(col.field)}>
                  {col.label}
                  {sortIndicator(col.field)}
                </th>
              ))}
              <th style={styles.th}>הערות / התקדמות</th>
              <th style={styles.th}>פעולות</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <TaskTableRow
                key={task.id}
                task={task}
                isSelected={selectedIds.has(task.id)}
                onToggleSelect={onToggleSelect}
                onToggle={onToggle}
                onSave={onSave}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}

export default TaskTable;
