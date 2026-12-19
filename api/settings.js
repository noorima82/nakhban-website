/* Festival countdown settings (admin only writes).
   GET  /api/settings            → { countdownAt } public read for the flip-clock
   POST /api/settings { key, countdownAt } → admin sets the deadline.
   countdownAt is a local Tehran datetime string 'YYYY-MM-DDTHH:mm' (Iran = +03:30, no DST). */
const { readDB, updateDB, json } = require('./_db.js');

function isAdmin(key) {
  return key && process.env.ADMIN_KEY && key === process.env.ADMIN_KEY;
}

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      const { data } = await readDB();
      return json(res, 200, { countdownAt: (data.settings && data.settings.countdownAt) || null });
    }
    if (req.method === 'POST') {
      const b = req.body || {};
      if (!isAdmin(b.key)) return json(res, 401, { error: 'unauthorized' });
      const v = String(b.countdownAt || '').trim();
      if (v && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) {
        return json(res, 400, { error: 'قالب تاریخ اشتباه است' });
      }
      let saved = null;
      await updateDB(d => {
        if (!d.settings) d.settings = {};
        d.settings.countdownAt = v || null;
        saved = d.settings.countdownAt;
        return true;
      });
      return json(res, 200, { ok: true, countdownAt: saved });
    }
    return json(res, 405, { error: 'method' });
  } catch (e) {
    return json(res, 500, { error: 'ذخیره تنظیمات انجام نشد؛ چند لحظه بعد دوباره تلاش کن' });
  }
};
