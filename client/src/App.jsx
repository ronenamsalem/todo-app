import { useState, useEffect } from 'react';

const formatDate = (isoString) => (isoString ? new Date(isoString).toLocaleString('he-IL') : '');

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState('medium');

  // מצבי סינון וחיפוש
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | completed
  const [priorityFilter, setPriorityFilter] = useState('all'); // all | high | medium | low
  const [searchQuery, setSearchQuery] = useState('');

  // מצב עריכה
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editPriority, setEditPriority] = useState('medium');

  const API_URL = `${import.meta.env.VITE_API_URL}/tasks`;

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('שגיאה בטעינת המשימות:', error);
    }
  };

  // הוספת משימה
  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, notes, priority }),
      });
      const newTask = await response.json();
      setTasks([newTask, ...tasks]);
      setTitle('');
      setNotes('');
      setPriority('medium');
    } catch (error) {
      console.error('שגיאה בהוספת משימה:', error);
    }
  };

  // שינוי סטטוס (Checkbox)
  const toggleComplete = async (task) => {
    try {
      const response = await fetch(`${API_URL}/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !task.completed }),
      });
      const updatedTask = await response.json();
      setTasks(tasks.map((t) => (t.id === task.id ? updatedTask : t)));
    } catch (error) {
      console.error('שגיאה בעדכון המשימה:', error);
    }
  };

  // התחלת מצב עריכה
  const startEditing = (task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditNotes(task.notes || '');
    setEditPriority(task.priority || 'medium');
  };

  // שמירת עריכה
  const saveEdit = async (id) => {
    if (!editTitle.trim()) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle,
          notes: editNotes,
          priority: editPriority,
        }),
      });
      const updatedTask = await response.json();
      setTasks(tasks.map((t) => (t.id === id ? updatedTask : t)));
      setEditingTaskId(null);
    } catch (error) {
      console.error('שגיאה בשמירת עריכה:', error);
    }
  };

  // מחיקת משימה
  const deleteTask = async (id) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק משימה זו?')) return;

    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      setTasks(tasks.filter((t) => t.id !== id));
    } catch (error) {
      console.error('שגיאה במחיקת משימה:', error);
    }
  };

  // 🔍 חישוב משימות מסוננות (לפי סטטוס, עדיפות וטקסט)
  const filteredTasks = tasks.filter((task) => {
    // 1. סינון לפי סטטוס
    if (statusFilter === 'active' && task.completed) return false;
    if (statusFilter === 'completed' && !task.completed) return false;

    // 2. סינון לפי עדיפות
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

    // 3. סינון לפי חיפוש טקסט
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.notes && task.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesSearch;
  });

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>מנהל המשימות שלי 📝</h1>
        <div style={styles.statsBar}>
          <span>📊 סה"כ: <b>{tasks.length}</b></span>
          <span>⏳ פתוחות: <b>{activeCount}</b></span>
          <span>✅ הושלמו: <b>{completedCount}</b></span>
        </div>
      </header>

      {/* טופס הוספה */}
      <form onSubmit={addTask} style={styles.form}>
        <div style={styles.inputRow}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="כותרת המשימה..."
            style={{ ...styles.input, flex: 2 }}
            required
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            style={styles.select}
          >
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

      {/* סרגל חיפוש וסינונים */}
      <div style={styles.controlsBar}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="🔍 חפש משימה..."
          style={styles.searchInput}
        />

        <div style={styles.filtersRow}>
          {/* סינון לפי סטטוס */}
          <div style={styles.filterButtons}>
            <button
              onClick={() => setStatusFilter('all')}
              style={statusFilter === 'all' ? styles.activeFilterBtn : styles.filterBtn}
            >
              הכל
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              style={statusFilter === 'active' ? styles.activeFilterBtn : styles.filterBtn}
            >
              פתוחות
            </button>
            <button
              onClick={() => setStatusFilter('completed')}
              style={statusFilter === 'completed' ? styles.activeFilterBtn : styles.filterBtn}
            >
              הושלמו
            </button>
          </div>

          {/* 🎯 סינון לפי עדיפות */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            style={styles.priorityFilterSelect}
          >
            <option value="all">כל העדיפויות 🎨</option>
            <option value="high">עדיפות גבוהה 🔴</option>
            <option value="medium">עדיפות בינונית 🟡</option>
            <option value="low">עדיפות נמוכה 🔵</option>
          </select>
        </div>
      </div>

      {/* רשימת המשימות */}
      <div style={styles.taskList}>
        {filteredTasks.length === 0 ? (
          <p style={styles.emptyState}>לא נמצאו משימות מתאימות 🎈</p>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              style={{
                ...styles.taskCard,
                backgroundColor: task.completed ? '#f0fdf4' : '#ffffff',
                borderColor: task.completed ? '#bbf7d0' : '#e2e8f0',
              }}
            >
              {editingTaskId === task.id ? (
                /* מצב עריכה */
                <div style={styles.editContainer}>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    style={styles.input}
                  />
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value)}
                    style={styles.select}
                  >
                    <option value="low">עדיפות נמוכה 🔵</option>
                    <option value="medium">עדיפות בינונית 🟡</option>
                    <option value="high">עדיפות גבוהה 🔴</option>
                  </select>
                  <textarea
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    style={styles.textarea}
                    rows={2}
                  />
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <button onClick={() => saveEdit(task.id)} style={styles.saveBtn}>
                      💾 שמור
                    </button>
                    <button onClick={() => setEditingTaskId(null)} style={styles.cancelBtn}>
                      ביטול
                    </button>
                  </div>
                </div>
              ) : (
                /* מצב תצוגה רגיל */
                <>
                  <div style={styles.taskHeader}>
                    <label style={styles.checkboxContainer}>
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleComplete(task)}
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
                      <button onClick={() => startEditing(task)} style={styles.editBtn}>
                        ✏️ ערוך
                      </button>
                      <button onClick={() => deleteTask(task.id)} style={styles.deleteButton}>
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
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '600px',
    margin: '40px auto',
    padding: '24px',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    direction: 'rtl',
    backgroundColor: '#f8fafc',
    borderRadius: '16px',
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)',
  },
  header: {
    textAlign: 'center',
    marginBottom: '20px',
    color: '#0f172a',
  },
  statsBar: {
    display: 'flex',
    justifyContent: 'space-around',
    backgroundColor: '#ffffff',
    padding: '10px',
    borderRadius: '8px',
    marginTop: '12px',
    fontSize: '14px',
    color: '#475569',
    border: '1px solid #e2e8f0',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginBottom: '20px',
    backgroundColor: '#ffffff',
    padding: '16px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
  },
  inputRow: {
    display: 'flex',
    gap: '10px',
  },
  input: {
    padding: '10px',
    fontSize: '15px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    outline: 'none',
  },
  select: {
    padding: '10px',
    fontSize: '14px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#fff',
    cursor: 'pointer',
  },
  textarea: {
    padding: '10px',
    fontSize: '14px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    outline: 'none',
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  addButton: {
    padding: '12px',
    fontSize: '15px',
    fontWeight: 'bold',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  controlsBar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginBottom: '20px',
  },
  searchInput: {
    padding: '10px',
    fontSize: '14px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    outline: 'none',
  },
  filtersRow: {
    display: 'flex',
    gap: '10px',
  },
  filterButtons: {
    display: 'flex',
    flex: 2,
    gap: '6px',
  },
  filterBtn: {
    flex: 1,
    padding: '8px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    fontSize: '13px',
  },
  activeFilterBtn: {
    flex: 1,
    padding: '8px',
    borderRadius: '6px',
    border: '1px solid #2563eb',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontSize: '13px',
  },
  priorityFilterSelect: {
    flex: 1,
    padding: '8px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    fontSize: '13px',
    cursor: 'pointer',
  },
  taskList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  taskCard: {
    padding: '16px',
    borderRadius: '12px',
    border: '1px solid',
    transition: 'all 0.2s ease-in-out',
  },
  taskHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  checkboxContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
  },
  taskTitle: {
    fontSize: '16px',
    fontWeight: '600',
  },
  taskNotes: {
    fontSize: '14px',
    color: '#475569',
    marginTop: '8px',
    marginRight: '28px',
    whiteSpace: 'pre-line',
  },
  datesContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '11px',
    color: '#94a3b8',
    marginTop: '12px',
    paddingTop: '8px',
    borderTop: '1px solid #f1f5f9',
  },
  priorityBadge: (p) => ({
    fontSize: '11px',
    padding: '2px 8px',
    borderRadius: '12px',
    backgroundColor: p === 'high' ? '#fee2e2' : p === 'medium' ? '#fef3c7' : '#e0f2fe',
    color: p === 'high' ? '#991b1b' : p === 'medium' ? '#92400e' : '#075985',
  }),
  editBtn: {
    backgroundColor: '#f1f5f9',
    border: '1px solid #cbd5e1',
    padding: '4px 8px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
    color: 'white',
    border: 'none',
    padding: '5px 10px',
    borderRadius: '6px',
    fontSize: '12px',
    cursor: 'pointer',
  },
  editContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  saveBtn: {
    backgroundColor: '#16a34a',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  cancelBtn: {
    backgroundColor: '#94a3b8',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  emptyState: {
    textAlign: 'center',
    color: '#64748b',
    padding: '20px',
  },
};

export default App;