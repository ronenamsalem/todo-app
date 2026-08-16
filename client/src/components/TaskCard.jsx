import { useState } from 'react';
import { styles } from '../styles';
import SubtaskEditor from './SubtaskEditor';

const formatDate = (isoString) => (isoString ? new Date(isoString).toLocaleString('he-IL') : '');
const formatDueDate = (dateString) => (dateString ? new Date(dateString).toLocaleDateString('he-IL') : '');

const isOverdue = (task) => {
  if (!task.dueDate || task.completed) return false;
  const today = new Date().toISOString().slice(0, 10);
  return task.dueDate < today;
};

function TaskCard({ task, onToggle, onSave, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftNotes, setDraftNotes] = useState(task.notes || '');
  const [draftPriority, setDraftPriority] = useState(task.priority || 'medium');
  const [draftDueDate, setDraftDueDate] = useState(task.dueDate || '');
  const [draftTagsInput, setDraftTagsInput] = useState((task.tags || []).join(', '));
  const [draftSubtasks, setDraftSubtasks] = useState(task.subtasks || []);

  const startEditing = () => {
    setDraftTitle(task.title);
    setDraftNotes(task.notes || '');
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
      notes: draftNotes,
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
          </div>
          <input
            type="text"
            value={draftTagsInput}
            onChange={(e) => setDraftTagsInput(e.target.value)}
            placeholder="תגיות (מופרדות בפסיקים)"
            style={styles.input}
          />
          <textarea
            value={draftNotes}
            onChange={(e) => setDraftNotes(e.target.value)}
            style={styles.textarea}
            rows={2}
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

          {task.notes && (
            <p style={{ ...styles.taskNotes, textDecoration: task.completed ? 'line-through' : 'none' }}>
              {task.notes}
            </p>
          )}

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
