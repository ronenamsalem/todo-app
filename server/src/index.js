const http = require('http');
const { Server } = require('socket.io');
const createApp = require('./app');
const { initSocketAuth } = require('./sockets');
const { ensureSchema } = require('./schema');
const { port, corsOrigin } = require('./config');

async function start() {
  await ensureSchema();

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
