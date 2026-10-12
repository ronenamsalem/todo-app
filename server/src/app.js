const express = require('express');
const cors = require('cors');
const { corsOrigin } = require('./config');
const { requireAuth } = require('./auth/auth.middleware');
const authRouter = require('./routes/auth.routes');
const createTasksRouter = require('./routes/tasks.routes');
const remindersRouter = require('./routes/reminders.routes');

// io מוזרק מ-index.js (במקום global) כדי שנתיבי /api/tasks יוכלו לשדר עדכונים
function createApp(io) {
  const app = express();

  app.use(cors({ origin: corsOrigin }));
  app.use(express.json());

  // בלי DB - נקודה זולה ל-ping "חימום" לפני ה-cron, כדי ש-Render יספיק להתעורר מ-spin down
  app.get('/api/health', (req, res) => res.json({ ok: true }));

  app.use('/api/auth', authRouter);
  app.use('/api/tasks', requireAuth, createTasksRouter(io));
  // מוגן בסוד משותף בתוך הראוטר עצמו, לא ב-JWT - קורא חיצוני (cron), לא משתמש מחובר
  app.use('/api/reminders', remindersRouter);

  return app;
}

module.exports = createApp;
