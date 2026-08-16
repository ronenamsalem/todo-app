const express = require('express');
const cors = require('cors');
const { corsOrigin } = require('./config');
const tasksRouter = require('./routes/tasks.routes');

const app = express();

app.use(cors({ origin: corsOrigin }));
app.use(express.json());

app.use('/api/tasks', tasksRouter);

module.exports = app;
