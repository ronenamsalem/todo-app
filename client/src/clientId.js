const KEY = 'todoClientId';

// מזהה ייחודי לכרטיסייה (לא למשתמש) - משמש בשלב הבא למניעת "הד" של אירועי realtime לכרטיסייה שיזמה את השינוי
export function getClientId() {
  let id = sessionStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(KEY, id);
  }
  return id;
}
