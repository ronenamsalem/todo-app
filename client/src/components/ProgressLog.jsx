import { useState } from 'react';
import { styles } from '../styles';
import { formatDueDate, todayDateString } from '../utils/date';

// יומן עדכונים מתוארך - תמיד אינטראקטיבי (כמו תת-משימות), לא רק במצב עריכה
// ה-parent אחראי לשמור בפועל (onAdd/onRemove קוראים ל-onSave עם המערך המעודכן)
function ProgressLog({ entries, onAdd, onRemove }) {
  const [draft, setDraft] = useState('');

  const handleAdd = () => {
    if (!draft.trim()) return;
    onAdd({ id: crypto.randomUUID(), date: todayDateString(), text: draft.trim() });
    setDraft('');
  };

  const sortedEntries = [...(entries || [])].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div style={styles.progressLog}>
      {sortedEntries.length === 0 && <span style={styles.progressEmpty}>אין עדכונים עדיין</span>}
      {sortedEntries.map((entry) => (
        <div key={entry.id} style={styles.progressEntry}>
          <span style={styles.progressDate}>{formatDueDate(entry.date)}:</span>
          <span style={styles.progressText}>{entry.text}</span>
          <button type="button" onClick={() => onRemove(entry.id)} style={styles.progressRemoveBtn}>
            ✕
          </button>
        </div>
      ))}
      <div style={styles.progressAddRow}>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder="הוסף עדכון..."
          style={styles.progressInput}
        />
        <button type="button" onClick={handleAdd} style={styles.progressAddBtn}>
          + הוסף
        </button>
      </div>
    </div>
  );
}

export default ProgressLog;
