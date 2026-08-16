import { styles } from '../styles';

function FilterBar({ searchQuery, onSearchChange, statusFilter, onStatusChange, priorityFilter, onPriorityChange }) {
  return (
    <div style={styles.controlsBar}>
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="🔍 חפש משימה..."
        style={styles.searchInput}
      />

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
      </div>
    </div>
  );
}

export default FilterBar;
