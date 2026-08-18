const { resendApiKey, reminderFromEmail } = require('./config');

const escapeHtml = (str) =>
  str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function sendReminderEmail(toEmail, tasks) {
  if (!resendApiKey) {
    throw new Error('RESEND_API_KEY חסר - הוסיפו אותו ל-.env כדי שתזכורות אימייל יעבדו');
  }

  const itemsHtml = tasks.map((t) => `<li>${escapeHtml(t.title)}</li>`).join('');
  const html = `
    <div style="font-family: sans-serif; direction: rtl; text-align: right;">
      <h2>תזכורת: משימות שמגיע זמנן היום 📅</h2>
      <ul>${itemsHtml}</ul>
    </div>
  `;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: reminderFromEmail,
      to: toEmail,
      subject: `יש לך ${tasks.length} משימות שמגיע זמנן היום`,
      html,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`שליחת מייל נכשלה: ${response.status} ${errorText}`);
  }
}

module.exports = { sendReminderEmail };
