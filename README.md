# Belajar Programming

Platform kursus pemrograman berbahasa Indonesia. Setiap kursus berisi materi bertahap, potongan kode yang bisa dijalankan langsung di halaman, latihan dengan penilaian otomatis lewat test, kuis per modul, dan progres belajar yang tersimpan per akun. Kursus pertama: Rust.

## Teknologi

| Bagian                | Pilihan                                                              |
| --------------------- | -------------------------------------------------------------------- |
| Framework             | Next.js 16 (App Router, Cache Components, output `standalone`)       |
| UI                    | React 19, Tailwind CSS 4, shadcn/ui, CodeMirror 6                    |
| Konten                | MDX dan YAML di folder `content/`, diproses oleh content-collections |
| Database              | PostgreSQL dengan Drizzle ORM                                        |
| Autentikasi           | Better Auth (email dan kata sandi)                                   |
| Menjalankan kode Rust | API [Rust Playground](https://play.rust-lang.org) resmi              |
| Test                  | Vitest (unit), skrip verifikasi konten                               |

Kode Rust tidak di-compile di server sendiri. Server meneruskan kode ke Rust Playground, sehingga VPS kecil pun cukup.

## Menjalankan di lokal

Prasyarat: Node.js 24, pnpm 10, dan akses SSH ke VPS yang menjalankan Postgres.

```bash
pnpm install
cp .env.example .env          # isi DATABASE_URL dan BETTER_AUTH_SECRET
```

Postgres di VPS hanya mendengarkan `127.0.0.1`, jadi buka SSH tunnel di terminal terpisah:

```bash
ssh -N -L 15432:127.0.0.1:5432 user@ip-vps
```

Lalu:

```bash
pnpm db:migrate   # sekali, atau setiap ada migrasi baru
pnpm dev          # http://localhost:3000
```

## Perintah

| Perintah                                             | Kegunaan                                                            |
| ---------------------------------------------------- | ------------------------------------------------------------------- |
| `pnpm dev`                                           | server development                                                  |
| `pnpm build`                                         | build produksi (sekaligus men-generate konten)                      |
| `pnpm test`                                          | unit test, termasuk pemeriksaan integritas konten                   |
| `pnpm lint` / `pnpm typecheck` / `pnpm format`       | kualitas kode                                                       |
| `pnpm content:verify [filter]`                       | menjalankan semua contoh kode dan solusi latihan di Rust Playground |
| `pnpm content:verify --root drafts/modules [filter]` | sama, untuk modul di `drafts/`                                      |
| `pnpm db:generate`                                   | membuat file migrasi dari perubahan schema                          |
| `pnpm db:migrate`                                    | menerapkan migrasi                                                  |
| `pnpm db:studio`                                     | melihat isi database                                                |

`pnpm test` membaca konten hasil generate, jadi jalankan `pnpm build` (atau `pnpm dev`) lebih dulu. `pnpm content:verify` membaca file konten langsung, jadi bisa dijalankan kapan saja.

## Struktur

```
content/courses/<kursus>/
  course.mdx               judul, ringkasan, level, urutan, logo, lalu pengantar kursus
  modules/NN-slug/
    module.yaml            judul, ringkasan, status, kuis (atau outline jika draft)
    NN-pelajaran.mdx       materi
    exercises/NN-*.yaml    latihan: starter, tests, solusi, petunjuk
  glossary.yaml            opsional
  cheatsheet.mdx           opsional
drafts/                    opsional, tidak ikut tampil di situs
  modules/NN-slug/         modul yang sedang ditulis, formatnya sama dengan modules/ milik kursus
src/
  app/                     routing saja: halaman tipis yang merangkai fitur
  features/
    auth/                  sesi, form masuk/daftar, menu pengguna
    curriculum/            akses konten, sidebar, plugin MDX
    runner/                menjalankan kode di Rust Playground, editor, tampilan diagnostik
    exercises/             penilaian latihan
    quiz/                  penilaian kuis (kunci jawaban hanya di server)
    progress/              progres, streak harian, dashboard
    playground/            playground semua bahasa (languages.tsx) dan berbagi kode lewat URL
    search/                pencarian Ctrl+K
    landing/               beranda, halaman kursus, dan bagian khas tiap kursus (course-showcase.tsx)
  components/              layout dan komponen UI bersama
  db/                      koneksi dan schema Drizzle
  lib/                     env, auth, utilitas
drizzle/                   file migrasi SQL
deploy/                    Dockerfile runtime, compose file, contoh env produksi
scripts/                   verifikasi konten dan deploy
```

## Menulis materi

Satu kursus adalah satu folder di `content/courses`, dan satu modul adalah satu folder di `modules/` milik kursus itu. Angka di depan nama folder dan file menentukan urutan, dan bagian setelahnya menjadi slug URL. Contoh: `content/courses/rust/modules/07-koleksi/03-hashmap.mdx` tampil di `/belajar/rust/koleksi/hashmap`.

Semua ID diawali slug kursus (`rust/koleksi/hashmap`), dan ID inilah yang disimpan di database untuk progres, latihan, dan kuis. Mengganti nama folder berarti mengganti ID, jadi progres lama perlu dimigrasikan.

URL lama sebelum ada banyak kursus (`/belajar/<modul>/...`, `/cheatsheet`, `/glosarium`) dialihkan permanen lewat `legacy-redirects.ts`. Slug kursus baru tidak boleh sama dengan slug modul di daftar itu; `pnpm test` memeriksanya.

Pengantar kursus ditulis di badan `course.mdx`. `<Fact figure="72%" source="Nama sumber, tanggal" href="https://...">` menampilkan satu alasan berbasis data lengkap dengan sumbernya; selalu pakai sumber primer.

Di dalam MDX:

- ` ```rust run ` membuat potongan kode yang bisa dijalankan dan diubah pembaca.
- ` ```rust run expect-error ` untuk contoh yang memang sengaja gagal dikompilasi atau panic.
- ` ```rust test ` untuk contoh berisi `#[test]`. Di situs tampil sebagai kode biasa, tetapi `content:verify` menjalankannya dengan `cargo test` dan semua test harus lulus. Tambahkan `expect-error` jika test-nya memang sengaja gagal.
- ` ```rust title="src/lib.rs" ` menampilkan nama file di atas blok kode.
- `<Callout type="note|tip|warning">` untuk catatan.

Contoh `expect-error` yang gagal dikompilasi ditandai "Gagal dikompilasi (memang disengaja)" di halaman, bukan sebagai kegagalan biasa.

Modul yang belum siap ditandai `status: draft` dengan daftar `outline` di `module.yaml`. Halamannya tampil sebagai rencana materi.

Setelah menulis atau mengubah materi, jalankan:

```bash
pnpm build && pnpm test && pnpm content:verify 07-koleksi
```

`content:verify` memastikan setiap contoh `run` berhasil, setiap contoh `test` lulus, setiap contoh `expect-error` memang gagal, solusi latihan lulus semua test, dan starter latihan belum lulus.

### Menulis modul di `drafts/` lalu menerbitkannya

Modul yang belum siap terbit bisa ditulis lengkap di `drafts/modules/NN-slug`, sementara `modules/` milik kursus hanya berisi kerangkanya (`status: draft` dan `outline`). Semua 16 modul Rust saat ini sudah terbit, jadi folder `drafts/` tidak ada. Untuk menerbitkan modul Rust baru dari sana:

```bash
pnpm content:verify --root drafts/modules 17-contoh   # pastikan semua contoh lulus
rm -r content/courses/rust/modules/17-contoh          # hapus kerangkanya, jika ada
mv drafts/modules/17-contoh content/courses/rust/modules/
pnpm build && pnpm test
```

Lalu deploy.

### Diagram pelajaran

`<Visual id="..." />` di MDX menampilkan diagram dari `src/features/visuals/specs.ts`. Ada empat
bentuk: `memory` (siapa memiliki atau meminjam data), `branch`, `chain`, dan `lanes` (lini waktu).
Test integritas konten memastikan setiap id dipakai dan terdefinisi.

### Latihan Git

Latihan dengan `kind: git` memakai simulator di `src/features/git-sim` (dipakai browser dan server).
`starter` berisi perintah penyiapan, `solution` perintah contoh. Penilaian membandingkan keadaan
akhir repo, bukan teks perintahnya. Test memastikan setiap solusi berjalan tanpa error.

### Latihan SQL

Latihan dengan `kind: sql` menjalankan PostgreSQL (PGlite, WASM) di web worker browser, sehingga VPS
tidak menjalankan SQL siapa pun. `starter` berisi tabel dan data awal, `tests` berisi hasil yang
diharapkan (`ordered`, `columns`, `rows` sebagai teks), `solution` contoh query. Server hanya
membandingkan baris hasil yang dikirim browser. Test menjalankan setiap solusi.

### Latihan TypeScript

Latihan dengan `kind: ts` dikompilasi dan dijalankan di web worker browser (`src/features/ts-run`).
`check` ditempel di belakang kode pelajar (pemanggilan fungsi dan `Expect<Equal<A, B>>`), `tests`
berisi output `console.log` yang diharapkan. Server tidak menjalankan kode pelajar. Setelah
memperbarui versi TypeScript, jalankan `node scripts/gen-ts-lib.mjs`.

### Latihan React

Latihan dengan `kind: react` memakai worker yang sama: JSX diterjemahkan (tanpa pemeriksaan tipe),
`check` memanggil `render(<Komponen />)` dan `tests` berisi markup yang diharapkan. Komponen bernama
`App` mendapat pratinjau interaktif di halaman.

### Latihan Redis dan MongoDB

`kind: redis` memakai simulator di `src/features/redis-sim` (dipakai browser dan server); jawaban
dinilai dari balasan perintah `check` dibandingkan dengan milik `solution`. `kind: mongo` memakai
worker TypeScript dengan `koleksi(data)` di atas `mingo`.

### Logo kursus

Isi `logo:` di `course.mdx` dengan berkas SVG di `public/brand`. Logo teknologi berasal dari Devicon
(MIT); hanya viewBox-nya yang diperlebar.

## Playground

`/playground` punya satu pilihan untuk setiap jenis latihan (Rust, SQL, TypeScript, React, MongoDB,
Redis, Git) dan memakai mesin yang sama dengan latihannya. Hanya Rust yang dijalankan di luar
browser. Alamat `/playground?bahasa=<jenis>` langsung membuka satu bahasa; tombol "Playground" di
halaman kursus memakai jenis latihan kursus itu. Contoh dan data awal ada di
`src/features/playground/templates.ts`.

## Tanya materi

Tombol di setiap pelajaran mencari jawaban di materi dan glosarium kursus itu (`src/features/ask`).
Ini pencarian BM25 di browser, bukan LLM: jawabannya kutipan materi dengan tautan ke bagiannya.
Indeksnya file statis `/belajar/<kursus>/tanya.json` yang dibuat saat build. Kalau ada pertanyaan
wajar yang jawabannya meleset, tambahkan ke `search.test.ts` lalu sesuaikan sinonim atau kata yang
diabaikan di `search.ts`.

## Skor, rank, dan papan peringkat

XP tidak disimpan: selalu dihitung ulang dari progres (`lesson_progress`, `exercise_submissions`,
`quiz_attempts`, `daily_activity`) oleh `src/features/rewards/lib/xp.ts`. Mengubah angka di sana
langsung berlaku surut untuk semua pelajar. Rank ada di `lib/ranks.ts`, lencana di `lib/badges.ts`.

Papan peringkat (`/peringkat`) bersifat opt-in: hanya pelajar yang menyetujui yang tampil, dengan
nama panggilan (tabel `leaderboard_profile`, migrasi `0002`). Papan dihitung saat halaman dibuka
tanpa cache; tambahkan cache bila pesertanya sudah ratusan.

## Deploy

Situs produksi: https://learn.dzulfikri.com

Aplikasi berjalan sebagai container Docker di VPS dan terhubung ke container `postgres_global` lewat jaringan `infra_network`. Build dilakukan di mesin lokal, karena VPS terlalu kecil untuk meng-compile Next.js. VPS hanya membuat image dari file hasil build.

Jalur request: Cloudflare (proxy, mode SSL Full) → nginx di host VPS (port 443, sertifikat Cloudflare Origin `*.dzulfikri.com`) → container di `127.0.0.1:3007`. Container sengaja hanya terikat ke localhost, jadi satu-satunya jalan masuk adalah nginx.

Rate limit (runner dan Better Auth) memakai entri pertama `X-Forwarded-For` sebagai IP klien. Header ini hanya bisa dipercaya karena `deploy/nginx.conf` memulihkan IP asli dari `CF-Connecting-IP` khusus untuk rentang IP Cloudflare, lalu menimpa `X-Forwarded-For`. Jika proxy di depan aplikasi diganti, pertahankan perilaku itu. Rentang IP Cloudflare sesekali berubah; bandingkan dengan https://www.cloudflare.com/ips/.

Persiapan sekali di VPS:

```bash
mkdir -p ~/projects/learn-rust
# salin deploy/.env.example menjadi ~/projects/learn-rust/.env, isi nilainya, lalu:
chmod 600 ~/projects/learn-rust/.env

# nginx (sekali, atau setiap deploy/nginx.conf berubah):
sudo cp nginx.conf /etc/nginx/sites-available/learn.dzulfikri.com   # salin dari deploy/nginx.conf
sudo ln -s /etc/nginx/sites-available/learn.dzulfikri.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

`BETTER_AUTH_URL` di `.env` VPS harus sama dengan URL publik (`https://learn.dzulfikri.com`).

Setiap kali deploy, dari mesin lokal:

```bash
DEPLOY_HOST=user@ip-vps PUBLIC_URL=https://learn.dzulfikri.com SSH_KEY=path/ke/key ./scripts/deploy.sh
```

Jika ada migrasi database baru, jalankan `pnpm db:migrate` lewat SSH tunnel sebelum deploy. Pengecualiannya migrasi data yang mengikuti kode baru, seperti `0001_prefix-course-ids` (menambahkan awalan `rust/` ke ID lama): jalankan tepat sesudah deploy, supaya baris yang masih ditulis kode lama selama deploy ikut dimigrasikan.

### Login Google dan GitHub

Tombolnya muncul di `/masuk` dan `/daftar` hanya jika ID dan secret provider diisi di `.env` VPS (lihat `deploy/.env.example`). Callback URL yang didaftarkan:

- Google (Google Cloud Console, OAuth client tipe Web application): `https://learn.dzulfikri.com/api/auth/callback/google`
- GitHub (Settings → Developer settings → OAuth Apps): `https://learn.dzulfikri.com/api/auth/callback/github`

Setelah mengisi `.env`, buat ulang container (`docker compose up -d --force-recreate`) atau deploy ulang. Login lewat Google/GitHub dengan email yang sudah terdaftar memakai kata sandi tidak digabung otomatis, karena email akun kata sandi tidak diverifikasi; penggunanya diminta masuk dengan kata sandi.
