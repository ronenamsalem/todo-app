import { useState } from 'react';
import { styles } from '../styles';
import SubtaskEditor from './SubtaskEditor';
import ProgressLog from './ProgressLog';
import { formatDate, formatDueDate, isOverdue } from '../utils/date';

function TaskCard({ task, onToggle, onSave, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftClient, setDraftClient] = useState(task.client || '');
  const [draftPriority, setDraftPriority] = useState(task.priority || 'medium');
  const [draftDueDate, setDraftDueDate] = useState(task.dueDate || '');
  const [draftTagsInput, setDraftTagsInput] = useState((task.tags || []).join(', '));
  const [draftSubtasks, setDraftSubtasks] = useState(task.subtasks || []);

  const startEditing = () => {
    setDraftTitle(task.title);
    setDraftClient(task.client || '');
    setDraftPriority(task.priority || 'medium');
    setDraftDueDate(task.dueDate || '');
    setDraftTagsInput((task.tags || []).join(', '));
    setDraftSubtasks(task.subtasks || []);
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!draftTitle.trim()) return;
    const tags = draftTagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    await onSave(task.id, {
      title: draftTitle,
      client: draftClient.trim() || null,
      priority: draftPriority,
      dueDate: draftDueDate || null,
      tags,
      subtasks: draftSubtasks,
    });
    setIsEditing(false);
  };

  // סימון תת-משימה כהושלמה ישירות מתצוגת הכרטיס (בלי להיכנס למצב עריכה)
  const toggleSubtaskDone = (subtaskId) => {
    const updated = (task.subtasks || []).map((s) =>
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    onSave(task.id, { subtasks: updated });
  };

  const addProgressEntry = (entry) => {
    onSave(task.id, { progressLog: [...(task.progressLog || []), entry] });
  };

  const removeProgressEntry = (entryId) => {
    onSave(task.id, { progressLog: (task.progressLog || []).filter((e) => e.id !== entryId) });
  };

  const completedSubtasks = (task.subtasks || []).filter((s) => s.completed).length;
  const totalSubtasks = (task.subtasks || []).length;

  return (
    <div
      style={{
        ...styles.taskCard,
        backgroundColor: task.completed ? 'var(--todo-success-bg)' : 'var(--todo-surface)',
        borderColor: task.completed ? 'var(--todo-success-border)' : 'var(--todo-border)',
      }}
    >
      {isEditing ? (
        <div style={styles.editContainer}>
          <input
            type="text"
            value={draftClient}
            onChange={(e) => setDraftClient(e.target.value)}
            placeholder="לקוח (אופציונלי)..."
            style={styles.input}
          />
          <input
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            style={styles.input}
          />
          <div style={styles.inputRow}>
            <select value={draftPriority} onChange={(e) => setDraftPriority(e.target.value)} style={styles.select}>
              <option value="low">עדיפות נמוכה 🔵</option>
              <option value="medium">עדיפות בינונית 🟡</option>
              <option value="high">עדיפות גבוהה 🔴</option>
            </select>
            <input
              type="date"
              value={draftDueDate}
              onChange={(e) => setDraftDueDate(e.target.value)}
              style={{ ...styles.input, flex: 1 }}
            />
            <button type="button" onClick={() => setDraftDueDate('')} style={styles.clearDateBtn}>
              נקה
            </button>
          </div>
          <input
            type="text"
            value={draftTagsInput}
            onChange={(e) => setDraftTagsInput(e.target.value)}
            placeholder="תגיות (מופרדות בפסיקים)"
            style={styles.input}
          />
          <SubtaskEditor subtasks={draftSubtasks} onChange={setDraftSubtasks} />
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <button onClick={handleSave} style={styles.saveBtn}>
              💾 שמור
            </button>
            <button onClick={() => setIsEditing(false)} style={styles.cancelBtn}>
              ביטול
            </button>
          </div>
        </div>
      ) : (
        <>
          <div style={styles.taskHeader}>
            <label style={styles.checkboxContainer}>
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => onToggle(task)}
                style={styles.checkbox}
              />
              <span
                style={{
                  ...styles.taskTitle,
                  textDecoration: task.completed ? 'line-through' : 'none',
                  color: task.completed ? 'var(--todo-text-muted)' : 'var(--todo-text)',
                }}
              >
                {task.title}
              </span>
            </label>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={styles.priorityBadge(task.priority)}>
                {task.priority === 'high' ? '🔴 גבוהה' : task.priority === 'medium' ? '🟡 בינונית' : '🔵 נמוכה'}
              </span>
              <button onClick={startEditing} style={styles.editBtn}>
                ✏️ ערוך
              </button>
              <button onClick={() => onDelete(task.id)} style={styles.deleteButton}>
                מחק
              </button>
            </div>
          </div>

          {task.client && <p style={styles.dueDateText}>👤 לקוח: {task.client}</p>}

          {task.tags && task.tags.length > 0 && (
            <div style={styles.tagsRow}>
              {task.tags.map((tag) => (
                <span key={tag} style={styles.tagBadge}>
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {task.dueDate && (
            <p style={isOverdue(task) ? styles.dueDateOverdue : styles.dueDateText}>
              📆 יעד: {formatDueDate(task.dueDate)}
              {isOverdue(task) ? ' (עבר המועד!)' : ''}
            </p>
          )}

          {totalSubtasks > 0 && (
            <div style={styles.subtasksContainer}>
              <p style={styles.subtaskProgress}>
                ☑️ תת-משימות: {completedSubtasks}/{totalSubtasks}
              </p>
              {task.subtasks.map((s) => (
                <div key={s.id} style={styles.subtaskRow}>
                  <input
                    type="checkbox"
                    checked={s.completed}
                    onChange={() => toggleSubtaskDone(s.id)}
                    style={styles.subtaskCheckbox}
                  />
                  <span style={{ textDecoration: s.completed ? 'line-through' : 'none' }}>{s.text}</span>
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: '8px', marginRight: '28px' }}>
            <ProgressLog entries={task.progressLog} onAdd={addProgressEntry} onRemove={removeProgressEntry} />
          </div>

          <div style={styles.datesContainer}>
            <span>📅 נוצר: {formatDate(task.createdAt)}</span>
            <span>✏️ עודכן: {formatDate(task.updatedAt)}</span>
          </div>
        </>
      )}
    </div>
  );
}

export default TaskCard;
