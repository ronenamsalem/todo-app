require('dotenv').config();

const port = process.env.PORT || 5000;
const databaseUrl = process.env.DATABASE_URL;
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
const jwtSecret = process.env.JWT_SECRET;

if (!databaseUrl) {
  throw new Error('DATABASE_URL חסר. העתיקו את .env.example ל-.env ומלאו את מחרוזת החיבור מ-Neon.');
}

if (!jwtSecret) {
  throw new Error('JWT_SECRET חסר. הוסיפו מחרוזת אקראית וארוכה ל-.env (למשל עם crypto.randomBytes).');
}

module.exports = { port, databaseUrl, corsOrigin, jwtSecret };
