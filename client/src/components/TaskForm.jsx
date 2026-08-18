import { useState } from 'react';
import { styles } from '../styles';
import SubtaskEditor from './SubtaskEditor';
import { todayDateString } from '../utils/date';

function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [client, setClient] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState(todayDateString);
  const [tagsInput, setTagsInput] = useState('');
  const [subtasks, setSubtasks] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    await onAdd({ title, client: client.trim() || null, priority, dueDate: dueDate || null, tags, subtasks });

    setTitle('');
    setClient('');
    setPriority('medium');
    setDueDate(todayDateString());
    setTagsInput('');
    setSubtasks([]);
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.inputRow}>
        <input
          type="text"
          value={client}
          onChange={(e) => setClient(e.target.value)}
          placeholder="לקוח (אופציונלי)..."
          style={{ ...styles.input, flex: 1 }}
        />
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="נושא המשימה..."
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
        <button type="button" onClick={() => setDueDate('')} style={styles.clearDateBtn}>
          נקה
        </button>
        <input
          type="text"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="תגיות (מופרדות בפסיקים)"
          style={{ ...styles.input, flex: 2 }}
        />
      </div>

      <SubtaskEditor subtasks={subtasks} onChange={setSubtasks} />

      <button type="submit" style={styles.addButton}>
        + הוסף משימה
      </button>
    </form>
  );
}

export default TaskForm;
