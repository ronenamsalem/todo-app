const { query } = require('./db');

// user_id נשאר nullable כרגע - ייאכף NOT NULL בשלב האימות (2), אחרי שתהיה טבלת users מאוכלסת
async function ensureSchema() {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      email         TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      user_id     INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title       TEXT NOT NULL,
      notes       TEXT,
      priority    TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
      completed   BOOLEAN NOT NULL DEFAULT false,
      due_date    DATE,
      tags        TEXT[] NOT NULL DEFAULT '{}',
      subtasks    JSONB NOT NULL DEFAULT '[]',
      created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

  await query('CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id)');

  // אוכפים NOT NULL רק עכשיו (שלב האימות) - בטוח כי אין עדיין משימות בלי משתמש
  await query('ALTER TABLE tasks ALTER COLUMN user_id SET NOT NULL');
}

module.exports = { ensureSchema };
