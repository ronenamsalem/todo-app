import { useState } from 'react';
import { styles } from '../styles';

function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState('medium');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onAdd({ title, notes, priority });
    setTitle('');
    setNotes('');
    setPriority('medium');
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.inputRow}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="כותרת המשימה..."
          style={{ ...styles.input, flex: 2 }}
          required
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)} style={styles.select}>
          <option value="low">עדיפות נמוכה 🔵</option>
          <option value="medium">עדיפות בינונית 🟡</option>
          <option value="high">עדיפות גבוהה 🔴</option>
        </select>
      </div>

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="הערות / פירוט (אופציונלי)..."
        style={styles.textarea}
        rows={2}
      />
      <button type="submit" style={styles.addButton}>
        + הוסף משימה
      </button>
    </form>
  );
}

export default TaskForm;
