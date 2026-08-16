import { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import TaskForm from '../components/TaskForm';
import FilterBar from '../components/FilterBar';
import TaskList from '../components/TaskList';
import { styles } from '../styles';

function TasksPage() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | completed
  const [priorityFilter, setPriorityFilter] = useState('all'); // all | high | medium | low
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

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

  const deleteTask = async (id) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק משימה זו?')) return;
    try {
      await api.del(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (error) {
      console.error('שגיאה במחיקת משימה:', error);
    }
  };

  // 🔍 חישוב משימות מסוננות (לפי סטטוס, עדיפות וטקסט)
  const filteredTasks = tasks.filter((task) => {
    if (statusFilter === 'active' && task.completed) return false;
    if (statusFilter === 'completed' && !task.completed) return false;
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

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
      />

      <TaskList tasks={filteredTasks} onToggle={toggleComplete} onSave={saveTask} onDelete={deleteTask} />
    </div>
  );
}

export default TasksPage;
