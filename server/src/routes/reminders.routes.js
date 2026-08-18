const express = require('express');
const { query } = require('../db');
const { sendReminderEmail } = require('../email');
const { reminderSecret } = require('../config');

const router = express.Router();

// מוגן בסוד משותף, לא JWT - הקורא הוא שירות cron חיצוני, לא משתמש מחובר
router.post('/run', async (req, res) => {
  if (!reminderSecret || req.headers['x-reminder-secret'] !== reminderSecret) {
    return res.status(401).json({ error: 'לא מורשה' });
  }

  try {
    const { rows } = await query(`
      SELECT tasks.id, tasks.title, users.email
      FROM tasks
      JOIN users ON users.id = tasks.user_id
      WHERE tasks.due_date = CURRENT_DATE
        AND tasks.completed = false
        AND tasks.reminded_at IS NULL
    `);

    const tasksByEmail = new Map();
    for (const row of rows) {
      if (!tasksByEmail.has(row.email)) tasksByEmail.set(row.email, []);
      tasksByEmail.get(row.email).push(row);
    }

    let remindersSent = 0;
    for (const [email, userTasks] of tasksByEmail) {
      await sendReminderEmail(email, userTasks);
      const ids = userTasks.map((t) => t.id);
      await query('UPDATE tasks SET reminded_at = now() WHERE id = ANY($1)', [ids]);
      remindersSent += 1;
    }

    res.json({ remindersSent, tasksReminded: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
