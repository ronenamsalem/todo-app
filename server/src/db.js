const { Pool } = require('pg');
const { databaseUrl } = require('./config');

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
