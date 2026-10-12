const http = require('http');
const { Server } = require('socket.io');
const createApp = require('./app');
const { initSocketAuth } = require('./sockets');
const { ensureSchema } = require('./schema');
const { port, corsOrigin } = require('./config');

// Neon free tier נרדם כשאין תעבורה - בהתעוררות קרה (למשל cron של 06:00 שמעיר גם את Render) החיבור הראשון
// יכול להיכשל. בלי ניסיונות חוזרים התהליך קורס, Render מחזיר 503, וה-cron נכשל
async function ensureSchemaWithRetry(attempts = 5) {
  for (let i = 1; ; i++) {
    try {
      return await ensureSchema();
    } catch (err) {
      if (i >= attempts) throw err;
      console.warn(`אתחול סכמה נכשל (ניסיון ${i}/${attempts}), מנסה שוב:`, err.message);
      await new Promise((r) => setTimeout(r, 2000 * i));
    }
  }
}

async function start() {
  await ensureSchemaWithRetry();

  // io נוצר "מנותק" (בלי שרת) קודם, כדי לפתור את התלות המעגלית: app צריך io, http.Server צריך app,
  // ו-Socket.io חייב להתחבר (attach) לשרת http אחרי שה-app כבר קיים כדי שה-routing ביניהם יעבוד נכון
  const io = new Server({ cors: { origin: corsOrigin } });
  initSocketAuth(io);

  const app = createApp(io);
  const httpServer = http.createServer(app);
  io.attach(httpServer);

  httpServer.listen(port, () => {
    console.log(`🚀 השרת פועל בפורט http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error('שגיאה באתחול השרת:', err);
  process.exit(1);
});
