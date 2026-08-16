import { useState } from 'react';
import { styles } from '../styles';

const formatDate = (isoString) => (isoString ? new Date(isoString).toLocaleString('he-IL') : '');

function TaskCard({ task, onToggle, onSave, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftNotes, setDraftNotes] = useState(task.notes || '');
  const [draftPriority, setDraftPriority] = useState(task.priority || 'medium');

  const startEditing = () => {
    setDraftTitle(task.title);
    setDraftNotes(task.notes || '');
    setDraftPriority(task.priority || 'medium');
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!draftTitle.trim()) return;
    await onSave(task.id, { title: draftTitle, notes: draftNotes, priority: draftPriority });
    setIsEditing(false);
  };

  return (
    <div
      style={{
        ...styles.taskCard,
        backgroundColor: task.completed ? '#f0fdf4' : '#ffffff',
        borderColor: task.completed ? '#bbf7d0' : '#e2e8f0',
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
          <select value={draftPriority} onChange={(e) => setDraftPriority(e.target.value)} style={styles.select}>
            <option value="low">עדיפות נמוכה 🔵</option>
            <option value="medium">עדיפות בינונית 🟡</option>
            <option value="high">עדיפות גבוהה 🔴</option>
          </select>
          <textarea
            value={draftNotes}
            onChange={(e) => setDraftNotes(e.target.value)}
            style={styles.textarea}
            rows={2}
          />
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
                  color: task.completed ? '#64748b' : '#1e293b',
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
