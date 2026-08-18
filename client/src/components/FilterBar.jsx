import { styles } from '../styles';

function FilterBar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  sortBy,
  onSortChange,
  darkMode,
  onToggleDarkMode,
  viewMode,
  onViewModeChange,
}) {
  return (
    <div style={styles.controlsBar}>
      <div style={styles.viewToggleRow}>
        <button
          onClick={() => onViewModeChange('cards')}
          style={viewMode === 'cards' ? styles.viewToggleBtnActive : styles.viewToggleBtn}
        >
          🗂️ כרטיסים
        </button>
        <button
          onClick={() => onViewModeChange('table')}
          style={viewMode === 'table' ? styles.viewToggleBtnActive : styles.viewToggleBtn}
        >
          📋 טבלה
        </button>
      </div>

      <div style={styles.searchRow}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="🔍 חפש משימה..."
          style={styles.searchInput}
        />
        <button onClick={onToggleDarkMode} style={styles.darkModeBtn} title="החלפת מצב תצוגה">
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>

      <div style={styles.filtersRow}>
        <div style={styles.filterButtons}>
          <button
            onClick={() => onStatusChange('all')}
            style={statusFilter === 'all' ? styles.activeFilterBtn : styles.filterBtn}
          >
            הכל
          </button>
          <button
            onClick={() => onStatusChange('active')}
            style={statusFilter === 'active' ? styles.activeFilterBtn : styles.filterBtn}
          >
            פתוחות
          </button>
          <button
            onClick={() => onStatusChange('completed')}
            style={statusFilter === 'completed' ? styles.activeFilterBtn : styles.filterBtn}
          >
            הושלמו
          </button>
        </div>

        <select value={priorityFilter} onChange={(e) => onPriorityChange(e.target.value)} style={styles.priorityFilterSelect}>
          <option value="all">כל העדיפויות 🎨</option>
          <option value="high">עדיפות גבוהה 🔴</option>
          <option value="medium">עדיפות בינונית 🟡</option>
          <option value="low">עדיפות נמוכה 🔵</option>
        </select>

        <select value={sortBy} onChange={(e) => onSortChange(e.target.value)} style={styles.priorityFilterSelect}>
          <option value="newest">מיון: חדש ביותר</option>
          <option value="dueDate">מיון: תאריך יעד</option>
          <option value="priority">מיון: עדיפות</option>
          <option value="alphabetical">מיון: א-ב</option>
          <option value="client">מיון: לקוח</option>
          <option value="createdAt">מיון: נוצר</option>
          <option value="updatedAt">מיון: עודכן</option>
        </select>
      </div>
    </div>
  );
}

export default FilterBar;
