// Pengujian alur utama CatchUp English. Jalankan dengan: npm test
process.env.NODE_ENV = 'test';
process.env.DISABLE_LT = '1';     // tes tidak bergantung pada internet
process.env.DISABLE_DICT = '1';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { openDb } = require('../src/db');
const { createApp } = require('../src/app');

let server, base, token;
const call = async (method, url, body, tk = token) => {
  const res = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(tk ? { Authorization: 'Bearer ' + tk } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
};

before(async () => {
  const app = createApp(openDb(':memory:'));
  await new Promise((r) => { server = app.listen(0, r); });
  base = 'http://127.0.0.1:' + server.address().port;
});
after(() => server.close());

test('registrasi menolak kata sandi yang memakai karakter spesial', async () => {
  const r = await call('POST', '/api/auth/register', { name: 'Nova', username: 'nova01', password: 'Abcdef12!' });
  assert.equal(r.status, 400);
});

test('registrasi menolak kata sandi tanpa huruf besar', async () => {
  const r = await call('POST', '/api/auth/register', { name: 'Nova', username: 'nova01', password: 'abcdef12' });
  assert.equal(r.status, 400);
});

test('registrasi dan login berhasil', async () => {
  const reg = await call('POST', '/api/auth/register', { name: 'Nova', username: 'Nova01', password: 'Belajar2026' });
  assert.equal(reg.status, 201);
  const dup = await call('POST', '/api/auth/register', { name: 'Lain', username: 'nova01', password: 'Belajar2026' });
  assert.equal(dup.status, 409);
  const bad = await call('POST', '/api/auth/login', { username: 'nova01', password: 'SalahTotal1' });
  assert.equal(bad.status, 401);
  const ok = await call('POST', '/api/auth/login', { username: 'nova01', password: 'Belajar2026' });
  assert.equal(ok.status, 200);
  token = ok.data.token;
});

test('endpoint terlindungi menolak permintaan tanpa token', async () => {
  const r = await call('GET', '/api/progress', null, null);
  assert.equal(r.status, 401);
});

test('kuis kosakata: 10 soal, skor dihitung dan masuk dashboard', async () => {
  const q = await call('GET', '/api/vocab/quiz');
  assert.equal(q.data.questions.length, 10);
  const { words } = require('../src/words');
  // jawab benar 7 dari 10
  const answers = q.data.questions.map((item, i) => {
    const w = words.find((x) => x.id === item.wordId);
    const wrong = item.options.find((o) => o !== w.meaning);
    return { wordId: item.wordId, choice: i < 7 ? w.meaning : wrong };
  });
  const s = await call('POST', '/api/vocab/quiz/submit', { answers });
  assert.equal(s.data.correct, 7);
  assert.equal(s.data.score, 70);
  const p = await call('GET', '/api/progress');
  assert.equal(p.data.modules.vocab.count, 1);
  assert.equal(p.data.modules.vocab.best, 70);
});

test('bank grammar berisi 30 soal pada 3 level', async () => {
  const { questions } = require('../src/grammar-bank');
  assert.equal(questions.length, 30);
  for (const lv of [1, 2, 3]) assert.equal(questions.filter((x) => x.level === lv).length, 10);
});

test('latihan grammar: pertanyaan tidak membocorkan jawaban dan skor benar', async () => {
  const q = await call('GET', '/api/grammar/questions?level=1');
  assert.equal(q.data.questions.length, 10);
  assert.equal(q.data.questions[0].answer, undefined);
  const { questions } = require('../src/grammar-bank');
  const answers = q.data.questions.map((item) => ({ id: item.id, choice: questions.find((x) => x.id === item.id).answer }));
  const s = await call('POST', '/api/grammar/submit', { level: 1, answers });
  assert.equal(s.data.score, 100);
});

test('cek tulisan: "She go to school yesterday." ditandai salah', async () => {
  const r = await call('POST', '/api/grammar/check', { text: 'She go to school yesterday.' });
  assert.equal(r.status, 200);
  assert.ok(r.data.issues.length >= 1);
  assert.ok(r.data.issues.some((i) => i.replacements.includes('went')));
});

test('cek tulisan: kalimat benar tidak mendapat saran', async () => {
  const r = await call('POST', '/api/grammar/check', { text: 'She goes to school every day.' });
  assert.equal(r.data.issues.length, 0);
});

test('skor speaking: kalimat sama persis = 100, kalimat berbeda < 100', async () => {
  const same = await call('POST', '/api/speaking/score', { sentenceId: 1, mode: 'speaking', transcript: 'i like to read books' });
  assert.equal(same.data.score, 100);
  const diff = await call('POST', '/api/speaking/score', { sentenceId: 1, mode: 'speaking', transcript: 'i like to write letters' });
  assert.ok(diff.data.score < 100 && diff.data.score > 0);
  assert.ok(diff.data.words.some((w) => !w.ok));
});

test('listening tersimpan terpisah dari speaking', async () => {
  await call('POST', '/api/speaking/score', { sentenceId: 2, mode: 'listening', transcript: 'My name is Nova' });
  const p = await call('GET', '/api/progress');
  assert.equal(p.data.modules.listening.count, 1);
  assert.equal(p.data.modules.speaking.count, 2);
});

test('ubah profil, kata sandi, dan tampilan', async () => {
  const prof = await call('PUT', '/api/account/profile', { name: 'Nova Baru', username: 'nova_baru' });
  assert.equal(prof.data.user.username, 'nova_baru');
  const wrongOld = await call('PUT', '/api/account/password', { oldPassword: 'Salah12345', newPassword: 'PasswordBaru1' });
  assert.equal(wrongOld.status, 400);
  const pw = await call('PUT', '/api/account/password', { oldPassword: 'Belajar2026', newPassword: 'PasswordBaru1' });
  assert.equal(pw.status, 200);
  const look = await call('PUT', '/api/account/appearance', { theme: 'glass', palette: 'custom', customColor: '#7a5cff' });
  assert.equal(look.data.user.theme, 'glass');
  const badLook = await call('PUT', '/api/account/appearance', { theme: 'tidakada', palette: 'pastel' });
  assert.equal(badLook.status, 400);
});
