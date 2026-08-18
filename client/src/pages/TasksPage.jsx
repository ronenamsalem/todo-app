import { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { connectSocket } from '../socket';
import { getClientId } from '../clientId';
import TaskForm from '../components/TaskForm';
import FilterBar from '../components/FilterBar';
import TaskList from '../components/TaskList';
import TaskTable from '../components/TaskTable';
import { styles } from '../styles';

function TasksPage() {
  const { user, token, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | completed
  const [priorityFilter, setPriorityFilter] = useState('all'); // all | high | medium | low
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // newest | dueDate | priority | alphabetical | createdAt | updatedAt
  const [sortDir, setSortDir] = useState('asc');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');
  const [viewMode, setViewMode] = useState(() => localStorage.getItem('viewMode') || 'cards'); // cards | table
  const [selectedIds, setSelectedIds] = useState(() => new Set());

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
    localStorage.setItem('darkMode', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('viewMode', viewMode);
  }, [viewMode]);

  // סנכרון בזמן אמת - חדר לפי משתמש בצד השרת מבטיח שרק המכשירים שלנו יקבלו את זה
  useEffect(() => {
    if (!token) return;
    const socket = connectSocket(token);

    const handleUpdate = ({ type, task, origin }) => {
      if (origin === getClientId()) return; // התעלמות מאירוע שהכרטיסייה הזו עצמה יזמה

      if (type === 'created') {
        setTasks((prev) => (prev.some((t) => t.id === task.id) ? prev : [task, ...prev]));
      } else if (type === 'updated') {
        setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
      } else if (type === 'deleted') {
        setTasks((prev) => prev.filter((t) => t.id !== task.id));
      }
    };

    // גם ב-connect ראשוני וגם אחרי ניתוק/reconnect (למשל התעוררות מ"שינה" ב-Render) - מסנכרן מחדש מהשרת
    const handleConnect = () => {
      fetchTasks();
    };

    socket.on('tasks:update', handleUpdate);
    socket.on('connect', handleConnect);

    return () => {
      socket.off('tasks:update', handleUpdate);
      socket.off('connect', handleConnect);
    };
  }, [token]);

  const fetchTasks = async () => {
    try {
      const data = await api.get('/tasks');
      setTasks(data || []);
    } catch (error) {
      console.error('שגיאה בטעינת המשימות:', error);
    }
  };

  const addTask = async (taskData) => {
    try {
      const newTask = await api.post('/tasks', taskData);
      setTasks((prev) => [newTask, ...prev]);
    } catch (error) {
      console.error('שגיאה בהוספת משימה:', error);
    }
  };

  const toggleComplete = async (task) => {
    try {
      const updatedTask = await api.put(`/tasks/${task.id}`, { completed: !task.completed });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updatedTask : t)));
    } catch (error) {
      console.error('שגיאה בעדכון המשימה:', error);
    }
  };

  const saveTask = async (id, fields) => {
    try {
      const updatedTask = await api.put(`/tasks/${id}`, fields);
      setTasks((prev) => prev.map((t) => (t.id === id ? updatedTask : t)));
    } catch (error) {
      console.error('שגיאה בשמירת עריכה:', error);
    }
  };

  const deleteTaskById = async (id) => {
    try {
      await api.del(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (error) {
      console.error('שגיאה במחיקת משימה:', error);
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק משימה זו?')) return;
    await deleteTaskById(id);
  };

  // 🔍 חישוב משימות מסוננות (לפי סטטוס, עדיפות וטקסט)
  const filteredTasks = tasks.filter((task) => {
    if (statusFilter === 'active' && task.completed) return false;
    if (statusFilter === 'completed' && !task.completed) return false;
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.client && task.client.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesSearch;
  });

  const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
  const compareTasks = (a, b) => {
    if (sortBy === 'dueDate') {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    }
    if (sortBy === 'priority') {
      return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    }
    if (sortBy === 'alphabetical') {
      return a.title.localeCompare(b.title, 'he');
    }
    if (sortBy === 'createdAt') {
      return a.createdAt.localeCompare(b.createdAt);
    }
    if (sortBy === 'client') {
      return (a.client || '').localeCompare(b.client || '', 'he');
    }
    if (sortBy === 'updatedAt') {
      return a.updatedAt.localeCompare(b.updatedAt);
    }
    return 0; // newest - כבר בסדר הזה מה-DB (id DESC)
  };
  const sortedTasks = [...filteredTasks].sort((a, b) => (sortDir === 'asc' ? compareTasks(a, b) : -compareTasks(a, b)));

  // כותרת עמודה בטבלה: לחיצה ראשונה קובעת מיון עולה, לחיצה חוזרת על אותה עמודה מחליפה כיוון
  const handleSortClick = (field) => {
    if (sortBy === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds((prev) =>
      sortedTasks.every((t) => prev.has(t.id)) ? new Set() : new Set(sortedTasks.map((t) => t.id))
    );
  };

  const bulkComplete = async () => {
    await Promise.all([...selectedIds].map((id) => saveTask(id, { completed: true })));
    setSelectedIds(new Set());
  };

  const bulkDelete = async () => {
    if (!window.confirm(`למחוק ${selectedIds.size} משימות נבחרות?`)) return;
    await Promise.all([...selectedIds].map((id) => deleteTaskById(id)));
    setSelectedIds(new Set());
  };

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div style={{ ...styles.container, maxWidth: viewMode === 'table' ? '1200px' : '600px' }}>
      <header style={styles.header}>
        <div style={styles.headerTop}>
          <span style={styles.userEmail}>{user?.email}</span>
          <button onClick={logout} style={styles.logoutBtn}>
            התנתקות
          </button>
        </div>
        <h1>מנהל המשימות שלי 📝</h1>
        <div style={styles.statsBar}>
          <span>📊 סה"כ: <b>{tasks.length}</b></span>
          <span>⏳ פתוחות: <b>{activeCount}</b></span>
          <span>✅ הושלמו: <b>{completedCount}</b></span>
        </div>
      </header>

      <TaskForm onAdd={addTask} />

      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        sortBy={sortBy}
        onSortChange={(field) => {
          setSortBy(field);
          setSortDir('asc');
        }}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {viewMode === 'table' ? (
        <TaskTable
          tasks={sortedTasks}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          sortBy={sortBy}
          sortDir={sortDir}
          onSortClick={handleSortClick}
          onToggle={toggleComplete}
          onSave={saveTask}
          onDelete={deleteTask}
          onBulkComplete={bulkComplete}
          onBulkDelete={bulkDelete}
        />
      ) : (
        <TaskList tasks={sortedTasks} onToggle={toggleComplete} onSave={saveTask} onDelete={deleteTask} />
      )}
    </div>
  );
}

export default TasksPage;
