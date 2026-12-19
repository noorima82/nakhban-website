/* POST { phone, pin } — resets the PIN of an existing account (forgot-password flow).
   Only updates the existing `pin` field; no schema or other data changes. */
const { updateDB, json } = require('./_db.js');

const FA = '۰۱۲۳۴۵۶۷۸۹';
function toEnDigits(s) {
  return String(s || '').replace(/[۰-۹]/g, d => String(FA.indexOf(d)));
}

module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return json(res, 405, { error: 'method' });
    const b = req.body || {};
    const phone = toEnDigits(b.phone).replace(/\D/g, '');
    const pin = String(b.pin || '').trim();
    if (!/^09\d{9}$/.test(phone)) return json(res, 400, { error: 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود' });
    if (!pin || pin.length < 4 || pin.length > 30) return json(res, 400, { error: 'رمز جدید باید بین ۴ تا ۳۰ کاراکتر باشد' });

    let found = null;
    await updateDB(d => {
      const r = d.registrants.find(x => x.phone === phone);
      if (!r) return null;
      found = r;
      if (r.pin === pin) return null;
      r.pin = pin;
      return true;
    });

    if (!found) return json(res, 404, { error: 'حسابی با این شماره پیدا نشد؛ اول ثبت‌نام کن' });
    return json(res, 200, { ok: true, user: { phone, name: found.name, field: found.field, grade: found.grade } });
  } catch (e) {
    return json(res, 500, { error: 'ارتباط با سرور برقرار نشد؛ چند لحظه بعد دوباره تلاش کن' });
  }
};
