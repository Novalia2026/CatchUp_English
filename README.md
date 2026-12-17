# CatchUp English

Kejar kemampuanmu, tingkatkan setiap hari.
Web belajar bahasa Inggris gratis: kosakata, grammar, speaking, dan listening dalam satu akun.

## Cara cepat menjalankan

Syarat: Node.js 18 atau lebih baru (disarankan versi LTS 20/22).

```bash
npm run setup     # install semua paket dan build tampilan (sekali saja)
npm start         # jalankan aplikasi
```

Buka http://localhost:3000 di Google Chrome, lalu daftar akun baru.

## Perintah lain

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Mode pengembangan (server + Vite). Buka http://localhost:5173 |
| `npm test` | Menjalankan 12 pengujian otomatis server |
| `npm run build` | Build ulang tampilan setelah mengubah kode di folder `client` |

## Struktur folder

```
catchup-english/
├─ server/          Express + SQLite (REST API)
│  ├─ src/          app.js, db.js, bank soal, penilaian, cek grammar
│  ├─ test/         pengujian otomatis
│  └─ data/         basis data dibuat otomatis di sini
└─ client/          React + Vite
   └─ src/          halaman, komponen, tema
```

## Fitur

- Registrasi, login, dashboard progres, dan menu akun (nama, username, kata sandi)
- Kosakata: flashcard (arti, contoh, audio, kamus daring) dan kuis 10 soal
- Grammar: 30 soal di 3 level dan cek tulisan (LanguageTool, cadangan aturan lokal)
- Speaking dan Listening: Web Speech API, skor kemiripan 0 sampai 100
- Pengaturan tampilan: 12 tema, 11 palet warna, plus warna sendiri

Aturan kata sandi: minimal 8 karakter, hanya huruf besar, huruf kecil, dan angka.
# CatchUp_English
