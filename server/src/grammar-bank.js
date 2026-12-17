// Soal grammar: level 1 (dasar), level 2 (menengah), level 3 (lanjut). Masing-masing 10 soal.
// Format: [level, pertanyaan, [pilihan], indeks jawaban benar, penjelasan]
const raw = [
  // ---------- Level 1 ----------
  [1, 'She ___ to school every morning.', ['go', 'goes', 'going', 'gone'], 1, 'Subjek orang ketiga tunggal (she) di simple present memakai verb + s/es, jadi "goes".'],
  [1, 'They ___ my classmates.', ['is', 'am', 'are', 'be'], 2, '"They" berpasangan dengan "are".'],
  [1, 'I have ___ apple in my bag.', ['a', 'an', 'the', 'some'], 1, 'Kata "apple" diawali bunyi vokal, jadi memakai "an".'],
  [1, 'He ___ not like spicy food.', ['do', 'does', 'is', 'are'], 1, 'Kalimat negatif simple present untuk he/she/it memakai "does not".'],
  [1, 'There ___ three books on the table.', ['is', 'am', 'are', 'was'], 2, 'Kata benda jamak (three books) memakai "there are".'],
  [1, 'We ___ playing football now.', ['is', 'are', 'am', 'do'], 1, 'Present continuous: we + are + verb-ing.'],
  [1, 'My brother is ___ than me.', ['tall', 'taller', 'tallest', 'more tall'], 1, 'Perbandingan dua hal untuk kata sifat pendek: adjective + er + than.'],
  [1, 'Where ___ you live?', ['do', 'does', 'is', 'are'], 0, 'Pertanyaan simple present dengan subjek "you" memakai "do".'],
  [1, 'The cat is sleeping ___ the sofa.', ['in', 'on', 'at', 'between'], 1, 'Benda yang berada di permukaan sesuatu memakai "on".'],
  [1, 'This is Rina. ___ is my cousin.', ['He', 'She', 'It', 'They'], 1, 'Rina adalah nama perempuan, jadi pronomina yang tepat "She".'],

  // ---------- Level 2 ----------
  [2, 'Yesterday I ___ a very interesting film.', ['see', 'saw', 'seen', 'seeing'], 1, 'Kata keterangan "yesterday" menandakan simple past. Bentuk lampau "see" adalah "saw".'],
  [2, 'She has lived here ___ 2020.', ['for', 'since', 'during', 'from'], 1, '"Since" dipakai bersama titik waktu awal (2020) pada present perfect.'],
  [2, 'If it rains tomorrow, we ___ at home.', ['stay', 'stayed', 'will stay', 'would stay'], 2, 'Conditional tipe 1: if + simple present, subjek + will + verb.'],
  [2, 'I am interested ___ learning programming.', ['on', 'at', 'in', 'about'], 2, 'Kolokasi yang benar adalah "interested in".'],
  [2, 'This is the ___ movie I have ever watched.', ['good', 'better', 'best', 'most good'], 2, 'Superlatif dari "good" adalah "best".'],
  [2, 'While I ___ dinner, the phone rang.', ['cook', 'was cooking', 'cooked', 'have cooked'], 1, 'Past continuous (was cooking) menunjukkan kegiatan yang sedang berlangsung ketika kegiatan lain memotongnya.'],
  [2, 'You ___ wear a helmet when riding a motorcycle.', ['should', 'might', 'would', 'could'], 0, '"Should" dipakai untuk saran atau kewajiban yang wajar.'],
  [2, 'He asked me ___ I was from.', ['where', 'what', 'who', 'which'], 0, 'Kalimat tanya tidak langsung tentang tempat memakai "where".'],
  [2, 'We have ___ money left, so we cannot buy it.', ['few', 'a few', 'little', 'many'], 2, '"Money" tidak dapat dihitung, dan konteksnya negatif, sehingga "little" yang tepat.'],
  [2, 'The train ___ when we arrived at the station.', ['already left', 'has already left', 'had already left', 'already leaves'], 2, 'Past perfect (had left) menunjukkan kejadian yang selesai lebih dulu dari kejadian lampau lainnya.'],

  // ---------- Level 3 ----------
  [3, 'If I ___ you, I would apply for that scholarship.', ['am', 'was', 'were', 'be'], 2, 'Conditional tipe 2 untuk situasi tidak nyata memakai "were" untuk semua subjek.'],
  [3, 'The report ___ by the team before the deadline.', ['finished', 'was finished', 'has finish', 'finishing'], 1, 'Kalimat pasif simple past: was/were + past participle.'],
  [3, 'She said that she ___ the file the day before.', ['sends', 'sent', 'had sent', 'has sent'], 2, 'Pada reported speech, simple past berubah menjadi past perfect.'],
  [3, 'The man ___ lives next door is a doctor.', ['who', 'whom', 'whose', 'which'], 0, '"Who" dipakai sebagai subjek relative clause untuk orang.'],
  [3, 'Neither of the students ___ the answer.', ['know', 'knows', 'are knowing', 'have known'], 1, '"Neither of" diikuti verb tunggal dalam bahasa Inggris baku.'],
  [3, 'I wish I ___ more time to prepare for the exam.', ['have', 'had', 'will have', 'would have'], 1, 'Pengandaian untuk kondisi sekarang yang tidak nyata memakai simple past setelah "wish".'],
  [3, 'By the time she arrives, we ___ the preparation.', ['finish', 'finished', 'will have finished', 'are finishing'], 2, 'Future perfect (will have + past participle) menunjukkan sesuatu yang sudah selesai sebelum titik waktu di masa depan.'],
  [3, 'Not only ___ late, but he also forgot his laptop.', ['he was', 'was he', 'he is', 'did he'], 1, 'Setelah "Not only" di awal kalimat, subjek dan auxiliary dibalik: "was he".'],
  [3, 'The project, ___ was started last year, is nearly complete.', ['that', 'who', 'which', 'what'], 2, 'Non-restrictive clause (diapit koma) memakai "which", bukan "that".'],
  [3, 'He suggested ___ the meeting to next week.', ['to postpone', 'postponing', 'postpone', 'postponed'], 1, '"Suggest" diikuti gerund (verb-ing).'],
];

const questions = raw.map((r, i) => ({
  id: i + 1, level: r[0], q: r[1], options: r[2], answer: r[3], explanation: r[4],
}));

module.exports = { questions };
