import { useState } from 'react';
import { styles } from '../styles';
import { formatDate, formatDueDate, isOverdue } from '../utils/date';
import ProgressLog from './ProgressLog';

function TaskTableRow({ task, isSelected, onToggleSelect, onToggle, onSave, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftClient, setDraftClient] = useState(task.client || '');
  const [draftPriority, setDraftPriority] = useState(task.priority || 'medium');
  const [draftDueDate, setDraftDueDate] = useState(task.dueDate || '');

  const startEditing = () => {
    setDraftTitle(task.title);
    setDraftClient(task.client || '');
    setDraftPriority(task.priority || 'medium');
    setDraftDueDate(task.dueDate || '');
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!draftTitle.trim()) return;
    await onSave(task.id, {
      title: draftTitle,
      client: draftClient.trim() || null,
      priority: draftPriority,
      dueDate: draftDueDate || null,
    });
    setIsEditing(false);
  };

  const addProgressEntry = (entry) => {
    onSave(task.id, { progressLog: [...(task.progressLog || []), entry] });
  };

  const removeProgressEntry = (entryId) => {
    onSave(task.id, { progressLog: (task.progressLog || []).filter((e) => e.id !== entryId) });
  };

  if (isEditing) {
    return (
      <tr>
        <td style={styles.td}></td>
        <td style={styles.td}>
          <input type="checkbox" checked={task.completed} onChange={() => onToggle(task)} style={styles.checkbox} />
        </td>
        <td style={styles.td}>
          <input type="text" value={draftClient} onChange={(e) => setDraftClient(e.target.value)} style={styles.input} />
        </td>
        <td style={styles.td}>
          <input type="text" value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} style={styles.input} />
        </td>
        <td style={styles.td}>
          <select value={draftPriority} onChange={(e) => setDraftPriority(e.target.value)} style={styles.select}>
            <option value="low">נמוכה 🔵</option>
            <option value="medium">בינונית 🟡</option>
            <option value="high">גבוהה 🔴</option>
          </select>
        </td>
        <td style={styles.td}>
          <input type="date" value={draftDueDate} onChange={(e) => setDraftDueDate(e.target.value)} style={styles.input} />
        </td>
        <td style={styles.td}>{formatDate(task.updatedAt)}</td>
        <td style={styles.td}>
          <ProgressLog entries={task.progressLog} onAdd={addProgressEntry} onRemove={removeProgressEntry} />
        </td>
        <td style={styles.td}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button onClick={handleSave} style={styles.saveBtn}>
              💾
            </button>
            <button onClick={() => setIsEditing(false)} style={styles.cancelBtn}>
              ✕
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr style={isSelected ? { backgroundColor: 'var(--todo-info-bg)' } : undefined}>
      <td style={styles.td}>
        <input type="checkbox" checked={isSelected} onChange={() => onToggleSelect(task.id)} style={styles.checkbox} />
      </td>
      <td style={styles.td}>
        <input type="checkbox" checked={task.completed} onChange={() => onToggle(task)} style={styles.checkbox} />
      </td>
      <td style={styles.td}>{task.client || '—'}</td>
      <td
        style={{
          ...styles.td,
          textDecoration: task.completed ? 'line-through' : 'none',
          color: task.completed ? 'var(--todo-text-muted)' : 'var(--todo-text)',
        }}
      >
        {task.title}
      </td>
      <td style={styles.td}>
        <span style={styles.priorityBadge(task.priority)}>
          {task.priority === 'high' ? '🔴 גבוהה' : task.priority === 'medium' ? '🟡 בינונית' : '🔵 נמוכה'}
        </span>
      </td>
      <td style={{ ...styles.td, color: isOverdue(task) ? 'var(--todo-danger)' : styles.td.color }}>
        {formatDueDate(task.dueDate)}
      </td>
      <td style={styles.td}>{formatDate(task.updatedAt)}</td>
      <td style={styles.td}>
        <ProgressLog entries={task.progressLog} onAdd={addProgressEntry} onRemove={removeProgressEntry} />
      </td>
      <td style={styles.td}>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button onClick={startEditing} style={styles.editBtn}>
            ✏️
          </button>
          <button onClick={() => onDelete(task.id)} style={styles.deleteButton}>
            מחק
          </button>
        </div>
      </td>
    </tr>
  );
}

export default TaskTableRow;
