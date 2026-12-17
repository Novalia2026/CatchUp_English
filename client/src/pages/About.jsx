import React from 'react';
import { PageHead } from '../components/ui.jsx';
import Logo from '../components/Logo.jsx';

const sources = [
  ['Free Dictionary API (dictionaryapi.dev)', 'Data kamus: lafal, definisi, dan audio kata.'],
  ['LanguageTool (API publik)', 'Pengecekan tulisan bahasa Inggris. Jika tidak terjangkau, aplikasi memakai aturan lokal sederhana.'],
  ['Web Speech API (bawaan browser)', 'SpeechSynthesis untuk membacakan kalimat dan SpeechRecognition untuk mengubah ucapan menjadi teks.'],
  ['Node.js dan Express', 'Server dan REST API. Lisensi MIT.'],
  ['React, React Router, dan Vite', 'Antarmuka web. Lisensi MIT.'],
  ['better-sqlite3', 'Basis data SQLite lokal. Lisensi MIT.'],
  ['bcryptjs dan jsonwebtoken', 'Hash kata sandi dan token masuk. Lisensi MIT.'],
];

export default function About() {
  return (
    <>
      <PageHead title="Tentang CatchUp English" sub="Kejar kemampuanmu, tingkatkan setiap hari." />
      <div className="card section about">
        <Logo size={56} />
        <p>CatchUp English adalah web gratis untuk melatih kosakata, grammar, speaking, dan listening dalam satu akun. Proyek ini dibuat untuk mata kuliah PPPTIK, Informatika PJJ S1, Universitas Siber Asia.</p>
        <h3>Sumber dan lisensi</h3>
        <ul className="plain">{sources.map(([n, d]) => <li key={n}><b>{n}</b><span>{d}</span></li>)}</ul>
        <p className="muted">Soal grammar, bank kata, dan kalimat latihan dibuat sendiri oleh tim.</p>
        <h3>Privasi</h3>
        <p>Data yang disimpan hanya nama, username, kata sandi dalam bentuk hash, pilihan tampilan, dan skor latihan. Teks tulisan dikirim ke LanguageTool hanya saat tombol Cek tulisan ditekan. Audio diproses oleh browser dan tidak disimpan aplikasi.</p>
        <h3>Batasan tahap awal</h3>
        <ul className="plain">
          <li><span>Skor speaking membandingkan teks hasil pengenalan suara, bukan penilaian per fonem.</span></li>
          <li><span>Pengenalan suara paling stabil di Google Chrome.</span></li>
          <li><span>Pengecekan tulisan dan kamus daring bergantung pada kuota dan ketersediaan API gratis.</span></li>
        </ul>
      </div>
    </>
  );
}
