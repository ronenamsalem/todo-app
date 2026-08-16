import TaskTableRow from './TaskTableRow';
import { styles } from '../styles';

const COLUMNS = [
  { field: 'alphabetical', label: 'כותרת' },
  { field: 'priority', label: 'עדיפות' },
  { field: 'dueDate', label: 'תאריך יעד' },
  { field: 'createdAt', label: 'נוצר' },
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

  return (
    <div>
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
      )}
    </div>
  );
}

export default TaskTable;
