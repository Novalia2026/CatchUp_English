const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const { words } = require('./words');
const { sentences } = require('./sentences');
const { questions } = require('./grammar-bank');
const { similarity, wordMatches, normalize } = require('./scoring');
const { checkText } = require('./grammar-check');

const THEMES = ['clay', 'glass', 'neumorph', 'brutal', 'tech4', 'tech5', 'minimal', 'dark', 'neon', 'retro', 'aurora', 'material'];
const PALETTES = ['pastel', 'red', 'navy', 'luxgreen', 'luxcream', 'luxbrown', 'teal', 'orange', 'royal', 'rosegold', 'mono', 'custom'];

function loadSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  const file = path.join(__dirname, '..', 'data', 'secret.key');
  try {
    if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8').trim();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const s = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(file, s);
    return s;
  } catch (e) {
    return crypto.randomBytes(48).toString('hex');
  }
}

const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function validatePassword(pw) {
  if (typeof pw !== 'string') return 'Kata sandi wajib diisi.';
  if (!/^[A-Za-z0-9]+$/.test(pw)) return 'Kata sandi hanya boleh berisi huruf besar, huruf kecil, dan angka.';
  if (pw.length < 8 || pw.length > 64) return 'Kata sandi minimal 8 karakter dan maksimal 64 karakter.';
  if (!/[A-Z]/.test(pw) || !/[a-z]/.test(pw) || !/[0-9]/.test(pw)) return 'Kata sandi harus mengandung huruf besar, huruf kecil, dan angka.';
  return null;
}
const validateName = (n) => (typeof n === 'string' && n.trim().length >= 2 && n.trim().length <= 50 ? null : 'Nama harus 2 sampai 50 karakter.');
const validateUsername = (u) => (typeof u === 'string' && /^[a-zA-Z0-9_]{4,20}$/.test(u) ? null : 'Username 4 sampai 20 karakter, hanya huruf, angka, dan garis bawah.');

function createApp(db) {
  const app = express();
  const secret = loadSecret();
  app.disable('x-powered-by');
  app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
  app.use(express.json({ limit: '50kb' }));

  const publicUser = (u) => ({ id: u.id, name: u.name, username: u.username, theme: u.theme, palette: u.palette, customColor: u.custom_color });
  const sign = (u) => jwt.sign({ uid: u.id }, secret, { expiresIn: '7d' });

  const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: process.env.NODE_ENV === 'test' ? 1000 : 60, standardHeaders: true, legacyHeaders: false, message: { error: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' } });

  function auth(req, res, next) {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Silakan masuk terlebih dahulu.' });
    try {
      const { uid } = jwt.verify(token, secret);
      const user = db.prepare('SELECT * FROM users WHERE id = ?').get(uid);
      if (!user) return res.status(401).json({ error: 'Akun tidak ditemukan.' });
      req.user = user;
      next();
    } catch (e) {
      res.status(401).json({ error: 'Sesi berakhir, silakan masuk lagi.' });
    }
  }

  const saveAttempt = (uid, module, score, correct, total, note) =>
    db.prepare('INSERT INTO attempts (user_id, module, score, correct, total, note) VALUES (?,?,?,?,?,?)').run(uid, module, score, correct, total, note || null);

  // ---------- Auth ----------
  app.post('/api/auth/register', authLimiter, (req, res) => {
    const { name, username, password } = req.body || {};
    const err = validateName(name) || validateUsername(username) || validatePassword(password);
    if (err) return res.status(400).json({ error: err });
    const uname = username.toLowerCase();
    if (db.prepare('SELECT id FROM users WHERE username = ?').get(uname)) return res.status(409).json({ error: 'Username sudah dipakai.' });
    const hash = bcrypt.hashSync(password, 10);
    const info = db.prepare('INSERT INTO users (name, username, password_hash) VALUES (?,?,?)').run(name.trim(), uname, hash);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ token: sign(user), user: publicUser(user) });
  });

  app.post('/api/auth/login', authLimiter, (req, res) => {
    const { username, password } = req.body || {};
    const user = typeof username === 'string' ? db.prepare('SELECT * FROM users WHERE username = ?').get(username.toLowerCase()) : null;
    if (!user || typeof password !== 'string' || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Username atau kata sandi salah.' });
    }
    res.json({ token: sign(user), user: publicUser(user) });
  });

  app.get('/api/auth/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));

  // ---------- Akun ----------
  app.put('/api/account/profile', auth, (req, res) => {
    const { name, username } = req.body || {};
    const err = validateName(name) || validateUsername(username);
    if (err) return res.status(400).json({ error: err });
    const uname = username.toLowerCase();
    const dup = db.prepare('SELECT id FROM users WHERE username = ? AND id != ?').get(uname, req.user.id);
    if (dup) return res.status(409).json({ error: 'Username sudah dipakai.' });
    db.prepare('UPDATE users SET name = ?, username = ? WHERE id = ?').run(name.trim(), uname, req.user.id);
    res.json({ user: publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)) });
  });

  app.put('/api/account/password', auth, (req, res) => {
    const { oldPassword, newPassword } = req.body || {};
    if (typeof oldPassword !== 'string' || !bcrypt.compareSync(oldPassword, req.user.password_hash)) {
      return res.status(400).json({ error: 'Kata sandi lama tidak cocok.' });
    }
    const err = validatePassword(newPassword);
    if (err) return res.status(400).json({ error: err });
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(newPassword, 10), req.user.id);
    res.json({ ok: true });
  });

  app.put('/api/account/appearance', auth, (req, res) => {
    const { theme, palette, customColor } = req.body || {};
    if (!THEMES.includes(theme) || !PALETTES.includes(palette)) return res.status(400).json({ error: 'Pilihan tema atau warna tidak dikenal.' });
    let custom = null;
    if (palette === 'custom') {
      if (typeof customColor !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(customColor)) return res.status(400).json({ error: 'Warna custom harus berformat #RRGGBB.' });
      custom = customColor.toLowerCase();
    }
    db.prepare('UPDATE users SET theme = ?, palette = ?, custom_color = ? WHERE id = ?').run(theme, palette, custom, req.user.id);
    res.json({ user: publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)) });
  });

  // ---------- Kosakata ----------
  app.get('/api/vocab/words', auth, (req, res) => {
    const level = Number(req.query.level);
    res.json({ words: level ? words.filter((w) => w.level === level) : words });
  });

  app.get('/api/vocab/dictionary/:word', auth, async (req, res) => {
    const w = String(req.params.word || '').toLowerCase();
    if (!/^[a-z-]{1,40}$/.test(w)) return res.status(400).json({ error: 'Kata tidak valid.' });
    const cached = db.prepare("SELECT json FROM dict_cache WHERE word = ? AND fetched_at > datetime('now','-30 days')").get(w);
    if (cached) return res.json({ ...JSON.parse(cached.json), cached: true });
    if (process.env.DISABLE_DICT === '1') return res.status(503).json({ error: 'Kamus daring dimatikan.', fallback: true });
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const r = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w), { signal: ctrl.signal });
      if (r.status === 404) return res.status(404).json({ error: 'Kata tidak ditemukan di kamus daring.', fallback: true });
      if (!r.ok) throw new Error('status ' + r.status);
      const data = await r.json();
      const e = data[0] || {};
      const phonetics = e.phonetics || [];
      const audio = (phonetics.find((p) => p.audio) || {}).audio || '';
      const out = {
        word: e.word || w,
        phonetic: e.phonetic || (phonetics.find((p) => p.text) || {}).text || '',
        audio,
        meanings: (e.meanings || []).slice(0, 3).map((m) => ({
          pos: m.partOfSpeech,
          definitions: (m.definitions || []).slice(0, 2).map((d) => ({ definition: d.definition, example: d.example || '' })),
        })),
      };
      db.prepare('INSERT OR REPLACE INTO dict_cache (word, json) VALUES (?, ?)').run(w, JSON.stringify(out));
      res.json(out);
    } catch (e) {
      res.status(503).json({ error: 'Kamus daring sedang tidak bisa dijangkau. Data lokal tetap bisa dipakai.', fallback: true });
    } finally {
      clearTimeout(timer);
    }
  });

  app.get('/api/vocab/quiz', auth, (req, res) => {
    const level = Number(req.query.level);
    const pool = level ? words.filter((w) => w.level === level) : words;
    const picked = shuffle(pool).slice(0, 10);
    const quiz = picked.map((w) => {
      const wrong = shuffle(words.filter((x) => x.id !== w.id && x.pos === w.pos && x.meaning !== w.meaning)).slice(0, 3);
      const filler = wrong.length < 3 ? shuffle(words.filter((x) => x.id !== w.id && x.meaning !== w.meaning && !wrong.includes(x))).slice(0, 3 - wrong.length) : [];
      return { wordId: w.id, word: w.word, pos: w.pos, options: shuffle([w.meaning, ...wrong.concat(filler).map((x) => x.meaning)]) };
    });
    res.json({ questions: quiz });
  });

  app.post('/api/vocab/quiz/submit', auth, (req, res) => {
    const answers = Array.isArray(req.body && req.body.answers) ? req.body.answers.slice(0, 10) : [];
    if (!answers.length) return res.status(400).json({ error: 'Belum ada jawaban.' });
    const review = answers.map((a) => {
      const w = words.find((x) => x.id === Number(a.wordId));
      if (!w) return null;
      return { wordId: w.id, word: w.word, choice: String(a.choice || ''), answer: w.meaning, ok: String(a.choice) === w.meaning, example: w.example };
    }).filter(Boolean);
    const correct = review.filter((r) => r.ok).length;
    const score = Math.round((correct / review.length) * 100);
    saveAttempt(req.user.id, 'vocab', score, correct, review.length, null);
    res.json({ score, correct, total: review.length, review });
  });

  // ---------- Grammar ----------
  app.get('/api/grammar/questions', auth, (req, res) => {
    const level = Number(req.query.level) || 1;
    const list = questions.filter((q) => q.level === level).map(({ id, level: l, q, options }) => ({ id, level: l, q, options }));
    if (!list.length) return res.status(400).json({ error: 'Level tidak tersedia.' });
    res.json({ questions: list });
  });

  app.post('/api/grammar/submit', auth, (req, res) => {
    const answers = Array.isArray(req.body && req.body.answers) ? req.body.answers : [];
    const level = Number(req.body && req.body.level) || 1;
    if (!answers.length) return res.status(400).json({ error: 'Belum ada jawaban.' });
    const results = answers.map((a) => {
      const q = questions.find((x) => x.id === Number(a.id));
      if (!q) return null;
      return { id: q.id, q: q.q, options: q.options, choice: Number.isInteger(a.choice) ? a.choice : null, answer: q.answer, ok: a.choice === q.answer, explanation: q.explanation };
    }).filter(Boolean);
    const total = questions.filter((q) => q.level === level).length;
    const correct = results.filter((r) => r.ok).length;
    const score = Math.round((correct / total) * 100);
    saveAttempt(req.user.id, 'grammar', score, correct, total, 'Level ' + level);
    res.json({ score, correct, total, results });
  });

  app.post('/api/grammar/check', auth, async (req, res) => {
    const text = req.body && req.body.text;
    if (typeof text !== 'string' || !text.trim()) return res.status(400).json({ error: 'Tulis dulu teks yang ingin dicek.' });
    if (text.length > 1000) return res.status(400).json({ error: 'Teks maksimal 1000 karakter.' });
    const result = await checkText(text);
    saveAttempt(req.user.id, 'check', null, null, result.issues.length, result.issues.length + ' saran');
    res.json(result);
  });

  // ---------- Speaking & Listening ----------
  app.get('/api/speaking/sentences', auth, (req, res) => {
    const level = Number(req.query.level);
    res.json({ sentences: level ? sentences.filter((s) => s.level === level) : sentences });
  });

  app.post('/api/speaking/score', auth, (req, res) => {
    const { sentenceId, transcript, mode } = req.body || {};
    const s = sentences.find((x) => x.id === Number(sentenceId));
    if (!s) return res.status(400).json({ error: 'Kalimat tidak ditemukan.' });
    if (!['speaking', 'listening'].includes(mode)) return res.status(400).json({ error: 'Mode harus speaking atau listening.' });
    if (typeof transcript !== 'string' || !normalize(transcript)) return res.status(400).json({ error: 'Hasil ucapan atau ketikan masih kosong.' });
    const score = similarity(s.text, transcript.slice(0, 300));
    const words = wordMatches(s.text, transcript.slice(0, 300));
    saveAttempt(req.user.id, mode, score, words.filter((w) => w.ok).length, words.length, 'Level ' + s.level);
    res.json({ score, target: s.text, words });
  });

  // ---------- Progres ----------
  app.get('/api/progress', auth, (req, res) => {
    const uid = req.user.id;
    const modules = {};
    for (const m of ['vocab', 'grammar', 'speaking', 'listening']) {
      const r = db.prepare('SELECT COUNT(*) AS n, MAX(score) AS best, ROUND(AVG(score)) AS avg FROM attempts WHERE user_id = ? AND module = ?').get(uid, m);
      const last = db.prepare('SELECT score, created_at FROM attempts WHERE user_id = ? AND module = ? ORDER BY id DESC LIMIT 1').get(uid, m);
      modules[m] = { count: r.n, best: r.best, avg: r.avg, last: last ? last.score : null };
    }
    modules.check = { count: db.prepare("SELECT COUNT(*) AS n FROM attempts WHERE user_id = ? AND module = 'check'").get(uid).n };
    const history = db.prepare("SELECT id, module, score, correct, total, note, datetime(created_at,'+7 hours') AS at FROM attempts WHERE user_id = ? ORDER BY id DESC LIMIT 15").all(uid);
    const scored = db.prepare('SELECT COUNT(*) AS n, ROUND(AVG(score)) AS avg, MAX(score) AS best FROM attempts WHERE user_id = ? AND score IS NOT NULL').get(uid);
    const total = db.prepare('SELECT COUNT(*) AS n FROM attempts WHERE user_id = ?').get(uid).n;
    const days = db.prepare("SELECT DISTINCT date(created_at,'+7 hours') AS d FROM attempts WHERE user_id = ? ORDER BY d DESC").all(uid).map((r) => r.d);
    let streak = 0;
    const today = db.prepare("SELECT date('now','+7 hours') AS d").get().d;
    let expected = today;
    if (days[0] && days[0] !== today) expected = db.prepare("SELECT date('now','+7 hours','-1 day') AS d").get().d;
    for (const d of days) {
      if (d === expected) {
        streak++;
        expected = db.prepare('SELECT date(?, \'-1 day\') AS d').get(expected).d;
      } else break;
    }
    const series = db.prepare('SELECT module, score FROM attempts WHERE user_id = ? AND score IS NOT NULL ORDER BY id DESC LIMIT 12').all(uid).reverse();
    res.json({ modules, history, series, summary: { sessions: total, avg: scored.avg, best: scored.best, streak } });
  });

  app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan.' }));

  // ---------- Berkas frontend hasil build ----------
  const dist = path.join(__dirname, '..', '..', 'client', 'dist');
  if (fs.existsSync(path.join(dist, 'index.html'))) {
    app.use(express.static(dist));
    app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
  } else {
    app.get('/', (req, res) => res.type('html').send('<h3>CatchUp English</h3><p>Antarmuka belum dibuild. Jalankan <code>npm run setup</code> di folder utama, atau <code>npm run dev</code> untuk mode pengembangan.</p>'));
  }

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Terjadi kesalahan di server.' });
  });
  return app;
}

module.exports = { createApp };
