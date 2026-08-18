require('dotenv').config();

const port = process.env.PORT || 5000;
const databaseUrl = process.env.DATABASE_URL;
// רשימה מופרדת בפסיקים - כך שגם ה-Vite הלוקלי וגם דומיין הפרודקשן (Vercel) יכולים להיות מורשים בו-זמנית
const corsOrigin = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim());
const jwtSecret = process.env.JWT_SECRET;

// תזכורות אימייל - אופציונלי: השרת עולה גם בלעדיהם, ה-endpoint עצמו מחזיר שגיאה ברורה אם ננסים להשתמש בו בלי הגדרה
const resendApiKey = process.env.RESEND_API_KEY;
const reminderSecret = process.env.REMINDER_SECRET;
const reminderFromEmail = process.env.REMINDER_FROM_EMAIL || 'onboarding@resend.dev';

if (!databaseUrl) {
  throw new Error('DATABASE_URL חסר. העתיקו את .env.example ל-.env ומלאו את מחרוזת החיבור מ-Neon.');
}

if (!jwtSecret) {
  throw new Error('JWT_SECRET חסר. הוסיפו מחרוזת אקראית וארוכה ל-.env (למשל עם crypto.randomBytes).');
}

module.exports = { port, databaseUrl, corsOrigin, jwtSecret, resendApiKey, reminderSecret, reminderFromEmail };
