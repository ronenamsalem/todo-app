const { Pool, types } = require('pg');
const { databaseUrl } = require('./config');

// בלי זה, עמודת DATE הייתה חוזרת כ-JS Date object וסובלת מהיסטים של timezone -
// DATE הוא תאריך "לוח שנה" טהור בלי שעה/אזור, אז משאירים אותו כמחרוזת YYYY-MM-DD גולמית
types.setTypeParser(1082, (val) => val);

// Render מריץ instance יחיד -> pool קטן מספיק, ו-Neon free tier מגביל חיבורים בכל מקרה
const pool = new Pool({
  connectionString: databaseUrl,
  ssl: true,
  max: 5,
});

// בלי מאזין error, ניתוק לא-צפוי של חיבור idle (קורה מול Neon) מקריס את כל התהליך
pool.on('error', (err) => {
  console.error('שגיאת pool בלתי צפויה:', err);
});

const query = (text, params) => pool.query(text, params);

module.exports = { pool, query };
