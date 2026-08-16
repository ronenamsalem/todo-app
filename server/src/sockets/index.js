const { verifyToken } = require('../auth/jwt');

// אותו verifyToken() שמאמת גם בקשות HTTP (auth.middleware.js) - לוגיקת האימות לא כפולה
function initSocketAuth(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('נדרשת התחברות'));
    }
    try {
      const payload = verifyToken(token);
      socket.userId = payload.userId;
      next();
    } catch {
      next(new Error('טוקן לא תקין או שפג תוקפו'));
    }
  });

  io.on('connection', (socket) => {
    // חדר לפי משתמש - כל המכשירים/כרטיסיות שלו מקבלים שידור, אף אחד אחר לא
    socket.join(`user:${socket.userId}`);
  });
}

module.exports = { initSocketAuth };
