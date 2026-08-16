const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// 🗄️ חיבור ל-SQLite (ייצור קובץ tasks.db במידה ולא קיים)
const db = new Database('tasks.db');

// יצירת טבלת המשימות במידה ואינה קיימת
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    notes TEXT,
    priority TEXT DEFAULT 'medium',
    completed INTEGER DEFAULT 0,
    createdAt TEXT,
    updatedAt TEXT
  )
`);

// 📌 1. קבלת כל המשימות
app.get('/api/tasks', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM tasks ORDER BY id DESC');
    const tasks = stmt.all().map(task => ({
      ...task,
      completed: Boolean(task.completed) // המרה מ-0/1 ל-boolean עבור React
    }));
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 📌 2. הוספת משימה חדשה
app.post('/api/tasks', (req, res) => {
  const { title, notes, priority } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'כותרת היא שדה חובה' });
  }

  const now = new Date().toLocaleString('he-IL');
  const taskPriority = priority || 'medium';

  try {
    const stmt = db.prepare(`
      INSERT INTO tasks (title, notes, priority, completed, createdAt, updatedAt)
      VALUES (?, ?, ?, 0, ?, ?)
    `);
    const info = stmt.run(title, notes || '', taskPriority, now, now);

    const newTask = {
      id: info.lastInsertRowid,
      title,
      notes: notes || '',
      priority: taskPriority,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 📌 3. עדכון משימה (סטטוס, כותרת, הערות, עדיפות)
app.put('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { title, notes, priority, completed } = req.body;

  const existingTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!existingTask) {
    return res.status(404).json({ error: 'משימה לא נמצאה' });
  }

  const updatedTitle = title !== undefined ? title : existingTask.title;
  const updatedNotes = notes !== undefined ? notes : existingTask.notes;
  const updatedPriority = priority !== undefined ? priority : existingTask.priority;
  const updatedCompleted = completed !== undefined ? (completed ? 1 : 0) : existingTask.completed;
  const now = new Date().toLocaleString('he-IL');

  try {
    const stmt = db.prepare(`
      UPDATE tasks
      SET title = ?, notes = ?, priority = ?, completed = ?, updatedAt = ?
      WHERE id = ?
    `);
    stmt.run(updatedTitle, updatedNotes, updatedPriority, updatedCompleted, now, id);

    const updatedTask = {
      id: Number(id),
      title: updatedTitle,
      notes: updatedNotes,
      priority: updatedPriority,
      completed: Boolean(updatedCompleted),
      createdAt: existingTask.createdAt,
      updatedAt: now,
    };

    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 📌 4. מחיקת משימה
app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  try {
    const stmt = db.prepare('DELETE FROM tasks WHERE id = ?');
    const result = stmt.run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'משימה לא נמצאה' });
    }

    res.json({ message: 'המשימה נמחקה בהצלחה', id: Number(id) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 השרת פועל בפורט http://localhost:${PORT}`);
});