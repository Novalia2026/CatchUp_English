// Pengecekan tulisan: utamakan LanguageTool (API publik), cadangannya aturan lokal sederhana.
const LT_URL = process.env.LT_URL || 'https://api.languagetool.org/v2/check';

const irregular = {
  go: 'went', see: 'saw', eat: 'ate', buy: 'bought', come: 'came', take: 'took', make: 'made',
  write: 'wrote', read: 'read', have: 'had', do: 'did', get: 'got', give: 'gave', know: 'knew',
  run: 'ran', speak: 'spoke', think: 'thought', teach: 'taught', meet: 'met', drink: 'drank',
  sleep: 'slept', begin: 'began', leave: 'left', bring: 'brought', find: 'found',
};
const pastMarkers = /\b(yesterday|last (?:night|week|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|\w+ days? ago|\w+ weeks? ago|\w+ years? ago)\b/i;
const thirdPerson = ['go', 'do', 'have', 'want', 'like', 'play', 'live', 'work', 'study', 'eat', 'make', 'need', 'read', 'write', 'watch', 'speak', 'teach', 'love', 'visit'];
const thirdFix = { go: 'goes', do: 'does', have: 'has' };

function issue(text, offset, length, message, replacements) {
  const start = Math.max(0, offset - 20);
  return {
    message, offset, length, replacements,
    context: text.slice(start, Math.min(text.length, offset + length + 20)),
    contextOffset: offset - start,
    rule: 'local',
  };
}

function localCheck(text) {
  const out = [];
  const add = (re, fn) => {
    let m;
    const r = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
    while ((m = r.exec(text)) !== null) {
      const res = fn(m);
      if (res) out.push(res);
      if (m[0].length === 0) r.lastIndex++;
    }
  };

  // Subjek orang ketiga tunggal + kata kerja dasar
  add(new RegExp(`\\b(he|she|it)\\s+(${thirdPerson.join('|')})\\b`, 'i'), (m) => {
    const verb = m[2].toLowerCase();
    const fixed = thirdFix[verb] || (/(s|sh|ch|x|o)$/.test(verb) ? verb + 'es' : verb + 's');
    const off = m.index + m[1].length + 1;
    // Lewati bila kalimatnya memakai penanda lampau (ditangani aturan lain)
    const sentence = text.slice(Math.max(0, text.lastIndexOf('.', m.index) + 1), text.indexOf('.', m.index) === -1 ? text.length : text.indexOf('.', m.index));
    if (pastMarkers.test(sentence)) return null;
    return issue(text, off, m[2].length, `Subjek "${m[1]}" memakai bentuk verb + s/es pada simple present.`, [fixed]);
  });

  // Penanda lampau dengan kata kerja bentuk dasar
  add(new RegExp(`\\b(${Object.keys(irregular).join('|')})\\b`, 'i'), (m) => {
    const sStart = text.lastIndexOf('.', m.index) + 1;
    const sEndRaw = text.indexOf('.', m.index);
    const sentence = text.slice(sStart, sEndRaw === -1 ? text.length : sEndRaw);
    if (!pastMarkers.test(sentence)) return null;
    // Hindari menandai bila sudah ada did/didn't/to sebelum kata kerja
    const before = text.slice(Math.max(0, m.index - 8), m.index).toLowerCase();
    if (/(did|didn't|to|will|can|must|should)\s*$/.test(before)) return null;
    return issue(text, m.index, m[1].length, 'Kalimat memuat penanda waktu lampau, gunakan bentuk past tense.', [irregular[m[1].toLowerCase()]]);
  });

  add(/\b(they|we|you)\s+(is|was)\b/i, (m) => {
    const fix = m[2].toLowerCase() === 'is' ? 'are' : 'were';
    return issue(text, m.index + m[1].length + 1, m[2].length, `"${m[1]}" berpasangan dengan "${fix}".`, [fix]);
  });
  add(/\bI\s+(is|are)\b/, (m) => issue(text, m.index + 2, m[1].length, 'Subjek "I" berpasangan dengan "am".', ['am']));
  add(/\b(people|children|men|women)\s+is\b/i, (m) => issue(text, m.index + m[1].length + 1, 2, `"${m[1]}" berbentuk jamak, gunakan "are".`, ['are']));
  add(/\b(he|she|it)\s+(don't|do not)\b/i, (m) => issue(text, m.index + m[1].length + 1, m[2].length, 'Untuk he/she/it, bentuk negatifnya "doesn\'t".', ["doesn't"]));
  add(/\bI\s+am\s+agree\b/i, (m) => issue(text, m.index, m[0].length, '"Agree" adalah kata kerja, tidak perlu "am".', ['I agree']));
  add(/\b(a)\s+([aeiou]\w*)/i, (m) => {
    if (/^(uni|use|usu|eu|one)/i.test(m[2])) return null;
    return issue(text, m.index, m[1].length, `Kata "${m[2]}" diawali bunyi vokal, gunakan "an".`, ['an']);
  });
  add(/\b(an)\s+([bcdfgjklmnpqrstvwxz]\w*)/i, (m) => {
    if (/^(hour|honest|honor|heir)/i.test(m[2])) return null;
    return issue(text, m.index, m[1].length, `Kata "${m[2]}" diawali bunyi konsonan, gunakan "a".`, ['a']);
  });
  add(/\bmore\s+(\w+er)\b/i, (m) => issue(text, m.index, m[0].length, 'Bentuk pembanding ganda: pilih "more" atau akhiran "-er", jangan keduanya.', [m[1]]));
  add(/(^|[\s(])i(?=[\s,.!?']|$)/, (m) => issue(text, m.index + m[1].length, 1, 'Kata "I" ditulis dengan huruf kapital.', ['I']));
  add(/ {2,}/, (m) => issue(text, m.index, m[0].length, 'Ada spasi ganda.', [' ']));
  return out.sort((a, b) => a.offset - b.offset);
}

async function ltCheck(text) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 7000);
  try {
    const res = await fetch(LT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: new URLSearchParams({ text, language: 'en-US' }).toString(),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error('LanguageTool status ' + res.status);
    const data = await res.json();
    return (data.matches || []).map((m) => ({
      message: m.message,
      offset: m.offset,
      length: m.length,
      replacements: (m.replacements || []).slice(0, 4).map((r) => r.value),
      context: m.context ? m.context.text : text.slice(m.offset, m.offset + m.length),
      contextOffset: m.context ? m.context.offset : 0,
      rule: m.rule && m.rule.id ? m.rule.id : 'languagetool',
    }));
  } finally {
    clearTimeout(timer);
  }
}

async function checkText(text) {
  if (process.env.DISABLE_LT !== '1') {
    try {
      const issues = await ltCheck(text);
      return { source: 'LanguageTool', issues };
    } catch (e) {
      // lanjut ke cadangan lokal
    }
  }
  return { source: 'aturan lokal (cadangan)', issues: localCheck(text) };
}

module.exports = { checkText, localCheck };
