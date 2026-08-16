const express = require('express');
const { query } = require('../db');

const TASK_COLUMNS = `
  id, title, notes, priority, completed,
  due_date AS "dueDate", tags, subtasks,
  created_at AS "createdAt", updated_at AS "updatedAt"
`;

// io מוזרק כתלות (לא global) כדי שה-handlers ישדרו לחדר של המשתמש מיד אחרי כתיבה מוצלחת ל-DB
function createTasksRouter(io) {
  const router = express.Router();

  const broadcast = (req, type, task) => {
    io.to(`user:${req.userId}`).emit('tasks:update', {
      type,
      task,
      origin: req.headers['x-client-id'] || null,
    });
  };

  // 📌 1. קבלת כל המשימות של המשתמש המחובר
  router.get('/', async (req, res) => {
    try {
      const { rows } = await query(
        `SELECT ${TASK_COLUMNS} FROM tasks WHERE user_id = $1 ORDER BY id DESC`,
        [req.userId]
      );
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 📌 2. הוספת משימה חדשה
  router.post('/', async (req, res) => {
    const { title, notes, priority, dueDate, tags, subtasks } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'כותרת היא שדה חובה' });
    }

    try {
      const { rows } = await query(
        `INSERT INTO tasks (user_id, title, notes, priority, due_date, tags, subtasks)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING ${TASK_COLUMNS}`,
        [
          req.userId,
          title,
          notes || '',
          priority || 'medium',
          dueDate || null,
          tags || [],
          JSON.stringify(subtasks || []),
        ]
      );
      const task = rows[0];
      broadcast(req, 'created', task);
      res.status(201).json(task);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 📌 3. עדכון משימה (סטטוס, כותרת, הערות, עדיפות) - רק אם שייכת למשתמש המחובר
  router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { title, notes, priority, completed, dueDate, tags, subtasks } = req.body;

    try {
      const { rows: existingRows } = await query(
        'SELECT * FROM tasks WHERE id = $1 AND user_id = $2',
        [id, req.userId]
      );
      const existingTask = existingRows[0];
      if (!existingTask) {
        return res.status(404).json({ error: 'משימה לא נמצאה' });
      }

      const updatedTitle = title !== undefined ? title : existingTask.title;
      const updatedNotes = notes !== undefined ? notes : existingTask.notes;
      const updatedPriority = priority !== undefined ? priority : existingTask.priority;
      const updatedCompleted = completed !== undefined ? completed : existingTask.completed;
      const updatedDueDate = dueDate !== undefined ? (dueDate || null) : existingTask.due_date;
      const updatedTags = tags !== undefined ? tags : existingTask.tags;
      const updatedSubtasks = subtasks !== undefined ? subtasks : existingTask.subtasks;

      const { rows } = await query(
        `UPDATE tasks
         SET title = $1, notes = $2, priority = $3, completed = $4,
             due_date = $5, tags = $6, subtasks = $7, updated_at = now()
         WHERE id = $8 AND user_id = $9
         RETURNING ${TASK_COLUMNS}`,
        [
          updatedTitle,
          updatedNotes,
          updatedPriority,
          updatedCompleted,
          updatedDueDate,
          updatedTags,
          JSON.stringify(updatedSubtasks),
          id,
          req.userId,
        ]
      );
      const task = rows[0];
      broadcast(req, 'updated', task);
      res.json(task);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 📌 4. מחיקת משימה - רק אם שייכת למשתמש המחובר
  router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
      const { rowCount } = await query(
        'DELETE FROM tasks WHERE id = $1 AND user_id = $2',
        [id, req.userId]
      );
      if (rowCount === 0) {
        return res.status(404).json({ error: 'משימה לא נמצאה' });
      }
      broadcast(req, 'deleted', { id: Number(id) });
      res.json({ message: 'המשימה נמחקה בהצלחה', id: Number(id) });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}

module.exports = createTasksRouter;
