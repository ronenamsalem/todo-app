require('dotenv').config();

const port = process.env.PORT || 5000;
const databaseUrl = process.env.DATABASE_URL;
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

if (!databaseUrl) {
  throw new Error('DATABASE_URL חסר. העתיקו את .env.example ל-.env ומלאו את מחרוזת החיבור מ-Neon.');
}

module.exports = { port, databaseUrl, corsOrigin };
