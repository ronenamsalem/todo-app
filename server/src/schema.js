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

  // מסמן אם וכתי נשלחה תזכורת אימייל עבור המשימה - מונע שליחה כפולה (שלב התזכורות)
  await query('ALTER TABLE tasks ADD COLUMN IF NOT EXISTS reminded_at TIMESTAMPTZ');

  // client: שם הלקוח שהמשימה שייכת אליו (טקסט חופשי)
  await query('ALTER TABLE tasks ADD COLUMN IF NOT EXISTS client TEXT');

  // progress_log מחליף את notes הישן: יומן עדכונים מתוארך במקום שדה טקסט יחיד שנדרס
  await query("ALTER TABLE tasks ADD COLUMN IF NOT EXISTS progress_log JSONB NOT NULL DEFAULT '[]'");

  // מיגרציה חד-פעמית ואידמפוטנטית: משימות ישנות עם notes שעדיין לא הועברו הופכות לרשומת יומן ראשונה
  await query(`
    UPDATE tasks
    SET progress_log = jsonb_build_array(
      jsonb_build_object('id', 'legacy', 'date', to_char(created_at, 'YYYY-MM-DD'), 'text', notes)
    )
    WHERE jsonb_array_length(progress_log) = 0 AND notes IS NOT NULL AND notes <> ''
  `);
}

module.exports = { ensureSchema };
