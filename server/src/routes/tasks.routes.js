const express = require('express');
const { query } = require('../db');

const TASK_COLUMNS = `
  id, title, client, priority, completed,
  due_date AS "dueDate", tags, subtasks, progress_log AS "progressLog",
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
    const { title, client, priority, dueDate, tags, subtasks } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'כותרת היא שדה חובה' });
    }

    try {
      const { rows } = await query(
        `INSERT INTO tasks (user_id, title, client, priority, due_date, tags, subtasks)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING ${TASK_COLUMNS}`,
        [
          req.userId,
          title,
          client || null,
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

  // 📌 3. עדכון משימה (סטטוס, כותרת, לקוח, עדיפות, יומן התקדמות...) - רק אם שייכת למשתמש המחובר
  router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { title, client, priority, completed, dueDate, tags, subtasks, progressLog } = req.body;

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
      const updatedClient = client !== undefined ? client : existingTask.client;
      const updatedPriority = priority !== undefined ? priority : existingTask.priority;
      const updatedCompleted = completed !== undefined ? completed : existingTask.completed;
      const updatedDueDate = dueDate !== undefined ? (dueDate || null) : existingTask.due_date;
      const updatedTags = tags !== undefined ? tags : existingTask.tags;
      const updatedSubtasks = subtasks !== undefined ? subtasks : existingTask.subtasks;
      const updatedProgressLog = progressLog !== undefined ? progressLog : existingTask.progress_log;

      // תאריך יעד השתנה -> מאפסים reminded_at כדי שתזכורת תישלח שוב אם התאריך החדש הוא היום
      const dueDateChanged = updatedDueDate !== existingTask.due_date;

      const { rows } = await query(
        `UPDATE tasks
         SET title = $1, client = $2, priority = $3, completed = $4,
             due_date = $5, tags = $6, subtasks = $7, progress_log = $8, updated_at = now(),
             reminded_at = CASE WHEN $9 THEN NULL ELSE reminded_at END
         WHERE id = $10 AND user_id = $11
         RETURNING ${TASK_COLUMNS}`,
        [
          updatedTitle,
          updatedClient,
          updatedPriority,
          updatedCompleted,
          updatedDueDate,
          updatedTags,
          JSON.stringify(updatedSubtasks),
          JSON.stringify(updatedProgressLog),
          dueDateChanged,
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
