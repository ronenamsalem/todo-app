const express = require('express');
const cors = require('cors');
const { corsOrigin } = require('./config');
const { requireAuth } = require('./auth/auth.middleware');
const authRouter = require('./routes/auth.routes');
const tasksRouter = require('./routes/tasks.routes');

const app = express();

app.use(cors({ origin: corsOrigin }));
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/tasks', requireAuth, tasksRouter);

module.exports = app;
