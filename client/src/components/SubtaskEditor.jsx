import { useState } from 'react';
import { styles } from '../styles';

// רכיב מבוקר: מקבל את רשימת התת-משימות מבחוץ ומדווח על כל שינוי דרך onChange
function SubtaskEditor({ subtasks, onChange }) {
  const [draft, setDraft] = useState('');

  const addSubtask = () => {
    if (!draft.trim()) return;
    onChange([...subtasks, { id: crypto.randomUUID(), text: draft.trim(), completed: false }]);
    setDraft('');
  };

  const toggleSubtask = (id) => {
    onChange(subtasks.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s)));
  };

  const removeSubtask = (id) => {
    onChange(subtasks.filter((s) => s.id !== id));
  };

  return (
    <div style={styles.subtaskEditor}>
      {subtasks.map((s) => (
        <div key={s.id} style={styles.subtaskRow}>
          <input
            type="checkbox"
            checked={s.completed}
            onChange={() => toggleSubtask(s.id)}
            style={styles.subtaskCheckbox}
          />
          <span style={{ flex: 1, textDecoration: s.completed ? 'line-through' : 'none' }}>{s.text}</span>
          <button type="button" onClick={() => removeSubtask(s.id)} style={styles.subtaskRemoveBtn}>
            ✕
          </button>
        </div>
      ))}
      <div style={styles.subtaskAddRow}>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addSubtask();
            }
          }}
          placeholder="תת-משימה חדשה..."
          style={styles.subtaskInput}
        />
        <button type="button" onClick={addSubtask} style={styles.subtaskAddBtn}>
          + הוסף
        </button>
      </div>
    </div>
  );
}

export default SubtaskEditor;
