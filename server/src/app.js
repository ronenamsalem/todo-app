const express = require('express');
const cors = require('cors');
const { corsOrigin } = require('./config');
const { requireAuth } = require('./auth/auth.middleware');
const authRouter = require('./routes/auth.routes');
const createTasksRouter = require('./routes/tasks.routes');

// io מוזרק מ-index.js (במקום global) כדי שנתיבי /api/tasks יוכלו לשדר עדכונים
function createApp(io) {
  const app = express();

  app.use(cors({ origin: corsOrigin }));
  app.use(express.json());

  app.use('/api/auth', authRouter);
  app.use('/api/tasks', requireAuth, createTasksRouter(io));

  return app;
}

module.exports = createApp;
