const app = require('./app');
const { ensureSchema } = require('./schema');
const { port } = require('./config');

async function start() {
  await ensureSchema();
  app.listen(port, () => {
    console.log(`🚀 השרת פועל בפורט http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error('שגיאה באתחול השרת:', err);
  process.exit(1);
});
