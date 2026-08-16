const { verifyToken } = require('./jwt');

// אותו verifyToken() משמש גם ל-HTTP וגם לאימות handshake של Socket.io בשלב הבא
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'נדרשת התחברות' });
  }

  try {
    const payload = verifyToken(token);
    req.userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ error: 'טוקן לא תקין או שפג תוקפו' });
  }
}

module.exports = { requireAuth };
