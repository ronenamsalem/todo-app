import { useState } from 'react';
import { styles } from '../styles';
import SubtaskEditor from './SubtaskEditor';

function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [subtasks, setSubtasks] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    await onAdd({ title, notes, priority, dueDate: dueDate || null, tags, subtasks });

    setTitle('');
    setNotes('');
    setPriority('medium');
    setDueDate('');
    setTagsInput('');
    setSubtasks([]);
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

      <div style={styles.inputRow}>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          style={{ ...styles.input, flex: 1 }}
        />
        <input
          type="text"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="תגיות (מופרדות בפסיקים)"
          style={{ ...styles.input, flex: 2 }}
        />
      </div>

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="הערות / פירוט (אופציונלי)..."
        style={styles.textarea}
        rows={2}
      />

      <SubtaskEditor subtasks={subtasks} onChange={setSubtasks} />

      <button type="submit" style={styles.addButton}>
        + הוסף משימה
      </button>
    </form>
  );
}

export default TaskForm;
