import type { VisualSpec } from "./types";

/** Semua diagram pelajaran. Dipanggil dari MDX lewat `<Visual id="..." />`. */
export const VISUALS: Record<string, VisualSpec> = {
  "ownership-move": {
    kind: "memory",
    title: "Move memindahkan kepemilikan, bukan menyalin data",
    caption: "Setelah move, s1 tidak boleh dipakai lagi. Data di heap tetap satu.",
    frames: [
      {
        code: 'let s1 = String::from("halo");',
        groups: [
          {
            owners: [{ name: "s1", role: "pemilik" }],
            target: { label: '"halo"', note: "di heap" },
          },
        ],
      },
      {
        code: "let s2 = s1;",
        groups: [
          {
            owners: [
              { name: "s1", role: "gone", note: "sudah dipindah" },
              { name: "s2", role: "pemilik" },
            ],
            target: { label: '"halo"', note: "data yang sama" },
          },
        ],
      },
    ],
  },
  "borrow-aturan": {
    kind: "memory",
    title: "Banyak pembaca, atau satu penulis",
    caption: "Referensi mutable baru boleh dibuat setelah r1 dan r2 tidak dipakai lagi.",
    frames: [
      {
        code: "let r1 = &s; let r2 = &s;",
        groups: [
          {
            owners: [
              { name: "s", role: "pemilik" },
              { name: "r1", role: "pinjam" },
              { name: "r2", role: "pinjam" },
            ],
            target: { label: '"halo"', note: "hanya dibaca" },
          },
        ],
      },
      {
        code: "let r3 = &mut s;",
        groups: [
          {
            owners: [
              { name: "s", role: "pemilik", note: "tidak dipakai dulu" },
              { name: "r3", role: "pinjam mutable" },
            ],
            target: { label: '"halo, dunia"', note: "boleh diubah" },
          },
        ],
      },
    ],
  },
  "slice-jendela": {
    kind: "lanes",
    title: "Slice adalah jendela ke data yang sama",
    caption: "Slice menyimpan titik awal dan panjang dalam byte, tanpa menyalin teksnya.",
    axis: ["byte 0", "byte 8", "byte 13"],
    lanes: [
      { label: "kalimat", bars: [{ from: 1, to: 3, text: "selamat pagi Jakarta", tone: "own" }] },
      { label: "&kalimat[0..7]", bars: [{ from: 1, to: 1, text: "selamat", tone: "borrow" }] },
      { label: "&kalimat[8..12]", bars: [{ from: 2, to: 2, text: "pagi", tone: "borrow" }] },
      { label: "&kalimat[13..]", bars: [{ from: 3, to: 3, text: "Jakarta", tone: "borrow" }] },
    ],
  },
  "enum-varian": {
    kind: "branch",
    title: "Satu tipe, beberapa bentuk",
    caption: "Sebuah nilai Pembayaran selalu tepat satu dari empat varian ini.",
    input: "enum Pembayaran",
    arms: [
      { when: "Tunai", then: "tanpa data", tone: "idle" },
      { when: "Transfer { bank, rekening }", then: "dua field bernama", tone: "borrow" },
      { when: "EWallet(String)", then: "satu teks", tone: "own" },
      { when: "Cicilan(u8, u32)", then: "dua angka", tone: "active" },
    ],
  },
  "match-cocok": {
    kind: "branch",
    title: "match membuka isi varian",
    caption: "Lengan diperiksa dari atas. Yang cocok mengikat data ke nama di polanya.",
    input: "keterangan(&Pembayaran::Cicilan(6, 150_000))",
    arms: [
      { when: "Pembayaran::Tunai", then: "tidak cocok", tone: "idle" },
      { when: "Pembayaran::Transfer { bank }", then: "tidak cocok", tone: "idle" },
      {
        when: "Pembayaran::Cicilan(bulan, per_bulan)",
        then: "6 x Rp150000, total Rp900000",
        tone: "own",
      },
    ],
  },
  "let-else": {
    kind: "branch",
    title: "let else: lanjut kalau cocok, keluar kalau tidak",
    caption: "Blok else wajib meninggalkan alur, misalnya dengan return.",
    input: "let Some(depan) = nama_depan.chars().next()",
    arms: [
      { when: "Some('A')", then: "depan dipakai di baris berikutnya", tone: "own" },
      { when: "None", then: 'else { return "?" }', tone: "warn" },
    ],
  },
  "panic-alur": {
    kind: "chain",
    title: "Yang terjadi saat panic",
    caption: "Secara bawaan stack digulung (unwind) dan nilai di sepanjang jalan di-drop.",
    steps: [
      { label: "tarik > saldo", note: "kondisi yang tidak boleh terjadi", tone: "warn" },
      { label: "panic!", note: "pesan dicetak", tone: "error" },
      { label: "unwind", note: "nilai di-drop", tone: "error" },
      { label: "berhenti", note: "thread utama selesai", tone: "idle" },
    ],
  },
  "tanda-tanya": {
    kind: "branch",
    title: "Operator ? punya dua jalan",
    caption: "Satu karakter menggantikan match yang meneruskan error.",
    input: "let h: u32 = harga.trim().parse()?;",
    arms: [
      { when: "Ok(15000)", then: "h = 15000, lanjut ke baris berikutnya", tone: "own" },
      { when: "Err(e)", then: "fungsi langsung return Err(e)", tone: "error" },
    ],
  },
  "panic-atau-result": {
    kind: "branch",
    title: "Panic atau Result?",
    caption: "Tanyakan: apakah pemanggil bisa berbuat sesuatu atas kegagalan ini?",
    input: "Ada yang salah",
    arms: [
      { when: "Bug: keadaan yang seharusnya mustahil", then: "panic!", tone: "error" },
      { when: "Wajar terjadi: input, file, jaringan", then: "kembalikan Result", tone: "own" },
    ],
  },
  "generik-monomorfisasi": {
    kind: "branch",
    title: "Satu kode, versi khusus untuk tiap tipe",
    caption: "Kompilator membuat versinya saat kompilasi, jadi tidak ada biaya saat berjalan.",
    input: "fn terbesar<T>(daftar: &[T]) -> &T",
    arms: [
      { when: "dipanggil dengan i32", then: "versi khusus i32", tone: "borrow" },
      { when: "dipanggil dengan char", then: "versi khusus char", tone: "active" },
    ],
  },
  "trait-kontrak": {
    kind: "branch",
    title: "Satu kontrak, beberapa cara memenuhinya",
    caption: "Kode pemanggil cukup tahu bahwa nilainya bisa diringkas.",
    input: "trait Ringkasan { fn ringkas(&self) -> String; }",
    arms: [
      { when: "impl Ringkasan for Berita", then: "judul (lokasi)", tone: "borrow" },
      { when: "impl Ringkasan for Status", then: "@pengguna: isi", tone: "active" },
    ],
  },
  "from-into": {
    kind: "chain",
    title: "Tulis From, dapat Into",
    caption: "Cukup implementasikan From; Into tersedia otomatis.",
    steps: [
      { label: "nilai: T", note: "tipe asal", tone: "idle" },
      { label: "impl From<T> for U", note: "yang kamu tulis", tone: "active" },
      { label: "U::from(nilai)", note: "atau nilai.into()", tone: "own" },
    ],
  },
  "lifetime-menggantung": {
    kind: "lanes",
    title: "Referensi tidak boleh hidup lebih lama dari datanya",
    caption: "r masih dipakai setelah x mati, jadi kompilator menolak programnya.",
    axis: ["let r;", "let x = 5;", "r = &x;", "}", "println!(r)"],
    lanes: [
      { label: "x", bars: [{ from: 2, to: 3, text: "x hidup", tone: "own" }] },
      { label: "r = &x", bars: [{ from: 3, to: 5, text: "meminjam x", tone: "error" }] },
    ],
  },
  "box-daftar": {
    kind: "chain",
    title: "Box memutus ukuran yang tak berujung",
    caption: "Tiap Box berukuran tetap (sebuah pointer), sedangkan isinya disimpan di heap.",
    steps: [
      { label: "Cons(1, Box)", tone: "own" },
      { label: "Cons(2, Box)", tone: "own" },
      { label: "Cons(3, Box)", tone: "own" },
      { label: "Nil", note: "ujung daftar", tone: "idle" },
    ],
  },
  "deref-coercion": {
    kind: "chain",
    title: "Deref dipanggil otomatis, selapis demi selapis",
    caption: "Karena itu sapa(&nama) jalan walaupun fungsinya meminta &str.",
    steps: [
      { label: "&KotakKu<String>", note: "yang kamu berikan", tone: "idle" },
      { label: "&String", note: "Deref milik KotakKu", tone: "borrow" },
      { label: "&str", note: "Deref milik String", tone: "own" },
    ],
  },
  "rc-pemilik": {
    kind: "memory",
    title: "Rc menghitung pemilik",
    caption: "Data baru dibebaskan ketika hitungan pemiliknya mencapai nol.",
    frames: [
      {
        code: "di dalam blok playlist_malam",
        groups: [
          {
            owners: [
              { name: "lagu", role: "pemilik" },
              { name: "playlist_pagi[0]", role: "pemilik" },
              { name: "playlist_malam[0]", role: "pemilik" },
            ],
            target: { label: "Bengawan Solo", note: "strong_count = 3" },
          },
        ],
      },
      {
        code: "setelah blok selesai",
        groups: [
          {
            owners: [
              { name: "lagu", role: "pemilik" },
              { name: "playlist_pagi[0]", role: "pemilik" },
              { name: "playlist_malam[0]", role: "gone", note: "di-drop" },
            ],
            target: { label: "Bengawan Solo", note: "strong_count = 2" },
          },
        ],
      },
    ],
  },
  "rc-siklus": {
    kind: "memory",
    title: "Dua Rc yang saling memegang tidak pernah bebas",
    caption: "Weak menunjuk tanpa menambah strong_count, sehingga siklusnya tidak terbentuk.",
    frames: [
      {
        code: "sebelum main selesai",
        groups: [
          {
            owners: [
              { name: "a", role: "pemilik" },
              { name: "b.berikutnya", role: "pemilik" },
            ],
            target: { label: "Simpul a", note: "strong_count = 2" },
          },
          {
            owners: [
              { name: "b", role: "pemilik" },
              { name: "a.berikutnya", role: "pemilik" },
            ],
            target: { label: "Simpul b", note: "strong_count = 2" },
          },
        ],
      },
      {
        code: "setelah a dan b di-drop",
        groups: [
          {
            owners: [{ name: "b.berikutnya", role: "pemilik" }],
            target: { label: "Simpul a", note: "strong_count = 1, bocor" },
          },
          {
            owners: [{ name: "a.berikutnya", role: "pemilik" }],
            target: { label: "Simpul b", note: "strong_count = 1, bocor" },
          },
        ],
      },
    ],
  },
  "thread-join": {
    kind: "lanes",
    title: "Dua thread berjalan berbarengan",
    caption:
      "join membuat thread utama menunggu. Urutan baris output bisa berbeda tiap dijalankan.",
    axis: ["1", "2", "3", "4", "5", "6"],
    lanes: [
      {
        label: "thread utama",
        bars: [
          { from: 1, to: 3, text: "langkah 1–3", tone: "borrow" },
          { from: 4, to: 5, text: "join: menunggu", tone: "warn" },
          { from: 6, to: 6, text: "selesai", tone: "own" },
        ],
      },
      { label: "thread baru", bars: [{ from: 1, to: 5, text: "langkah 1–5", tone: "active" }] },
    ],
  },
  "channel-kirim": {
    kind: "chain",
    title: "Pesan berpindah pemilik lewat channel",
    caption: "Setelah send, pengirim tidak boleh memakai pesan itu lagi.",
    steps: [
      { label: "tx.send(pesan)", note: "thread pengirim", tone: "active" },
      { label: "channel", note: "kepemilikan ikut pindah", tone: "idle" },
      { label: "rx.recv()", note: "thread utama menjadi pemilik", tone: "own" },
    ],
  },
  "mutex-giliran": {
    kind: "lanes",
    title: "Mutex membuat thread bergiliran",
    caption: "Kunci dilepas otomatis saat penjaganya (guard) keluar dari scope.",
    axis: ["waktu 1", "waktu 2", "waktu 3", "waktu 4"],
    lanes: [
      {
        label: "thread A",
        bars: [{ from: 1, to: 2, text: "memegang kunci", tone: "own" }],
      },
      {
        label: "thread B",
        bars: [
          { from: 1, to: 2, text: "menunggu", tone: "warn" },
          { from: 3, to: 4, text: "memegang kunci", tone: "own" },
        ],
      },
    ],
  },
  "scoped-bagi-kerja": {
    kind: "branch",
    title: "Satu data, empat pekerja",
    caption: "Tiap thread meminjam bagiannya; keempat subtotal dijumlahkan menjadi 5000050000.",
    input: "data: 1..=100_000",
    arms: [
      { when: "thread 1", then: "angka 1 sampai 25.000", tone: "borrow" },
      { when: "thread 2", then: "25.001 sampai 50.000", tone: "borrow" },
      { when: "thread 3", then: "50.001 sampai 75.000", tone: "borrow" },
      { when: "thread 4", then: "75.001 sampai 100.000", tone: "borrow" },
    ],
  },
  "future-malas": {
    kind: "chain",
    title: "Future tidak jalan sampai ditunggu",
    caption: "Memanggil fungsi async hanya membuat resepnya.",
    steps: [
      { label: 'ambil_data("profil", 200)', note: "membuat Future", tone: "idle" },
      { label: "belum jalan", note: "tidak ada yang dikerjakan", tone: "warn" },
      { label: ".await", note: "runtime mengerjakannya", tone: "active" },
      { label: "String", note: "hasilnya tersedia", tone: "own" },
    ],
  },
  "join-waktu": {
    kind: "lanes",
    title: "Berurutan 500 ms, bersamaan 300 ms",
    caption: "join! menunggu keduanya sekaligus, jadi lamanya mengikuti yang paling lambat.",
    axis: ["100 ms", "200 ms", "300 ms", "400 ms", "500 ms"],
    lanes: [
      {
        label: ".await berurutan",
        bars: [
          { from: 1, to: 2, text: "profil", tone: "borrow" },
          { from: 3, to: 5, text: "pesanan", tone: "active" },
        ],
      },
      { label: "join!: profil", bars: [{ from: 1, to: 2, text: "profil", tone: "borrow" }] },
      { label: "join!: pesanan", bars: [{ from: 1, to: 3, text: "pesanan", tone: "active" }] },
    ],
  },
  "thread-atau-async": {
    kind: "branch",
    title: "Thread atau async?",
    caption: "Keduanya bisa digabung dalam satu program.",
    input: "Pekerjaanmu kebanyakan apa?",
    arms: [
      { when: "Menghitung berat di CPU", then: "thread", tone: "active" },
      { when: "Banyak menunggu jaringan atau disk", then: "async", tone: "borrow" },
    ],
  },
  "git-tiga-area": {
    kind: "chain",
    title: "Dari folder ke riwayat",
    caption: "git restore --staged memindahkan perubahan kembali satu langkah.",
    steps: [
      { label: "working tree", note: "yang kamu edit", tone: "warn" },
      { label: "git add", tone: "idle" },
      { label: "staging area", note: "calon commit", tone: "active" },
      { label: "git commit", tone: "idle" },
      { label: "repository", note: "riwayat tersimpan", tone: "own" },
    ],
  },
  "git-head": {
    kind: "chain",
    title: "HEAD menunjuk branch, branch menunjuk commit",
    caption: "Commit baru memajukan branch yang ditunjuk HEAD.",
    steps: [
      { label: "HEAD", note: "kamu di sini", tone: "active" },
      { label: "fitur-kontak", note: "branch aktif", tone: "borrow" },
      { label: "commit terbaru", tone: "own" },
      { label: "commit induk", tone: "idle" },
    ],
  },
  "git-merge": {
    kind: "lanes",
    title: "Dua jalur bertemu di merge commit",
    caption: "Merge commit punya dua induk: ujung main dan ujung fitur-menu.",
    axis: ["awal", "bercabang", "maju", "merge"],
    lanes: [
      {
        label: "main",
        bars: [
          { from: 1, to: 1, text: "beranda", tone: "own" },
          { from: 3, to: 3, text: "lisensi", tone: "own" },
          { from: 4, to: 4, text: "merge", tone: "active" },
        ],
      },
      { label: "fitur-menu", bars: [{ from: 2, to: 3, text: "menu", tone: "borrow" }] },
    ],
  },
  "sql-urutan": {
    kind: "chain",
    title: "Urutan logis sebuah query",
    caption: "WHERE menyaring baris, HAVING menyaring kelompok.",
    steps: [
      { label: "FROM / JOIN", tone: "idle" },
      { label: "WHERE", tone: "borrow" },
      { label: "GROUP BY", tone: "active" },
      { label: "HAVING", tone: "borrow" },
      { label: "SELECT", tone: "own" },
      { label: "ORDER BY / LIMIT", tone: "idle" },
    ],
  },
  "sql-left-join": {
    kind: "branch",
    title: "LEFT JOIN tidak membuang baris kiri",
    caption: "Pelanggan tanpa pesanan tetap muncul, dengan kolom pesanan berisi NULL.",
    input: "pelanggan LEFT JOIN pesanan",
    arms: [
      { when: "Ayu (3 pesanan)", then: "tiga baris", tone: "own" },
      { when: "Bima (1 pesanan)", then: "satu baris", tone: "own" },
      { when: "Dedi (tanpa pesanan)", then: "satu baris, pesanan_id NULL", tone: "warn" },
    ],
  },
  "ts-union": {
    kind: "branch",
    title: "Penanda menentukan bentuknya",
    caption: "Setelah status diperiksa, compiler tahu properti mana yang ada.",
    input: "hasil.status",
    arms: [
      { when: '"memuat"', then: "tanpa data tambahan", tone: "idle" },
      { when: '"berhasil"', then: "boleh membaca hasil.data", tone: "own" },
      { when: '"gagal"', then: "boleh membaca hasil.pesan", tone: "warn" },
    ],
  },
  "react-render": {
    kind: "chain",
    title: "Siklus sebuah klik",
    caption: "Setter tidak mengubah variabel; ia meminta React merender ulang.",
    steps: [
      { label: "Klik", tone: "idle" },
      { label: "setJumlah(1)", tone: "active" },
      { label: "Komponen dipanggil lagi", tone: "borrow" },
      { label: "Layar diperbarui", tone: "own" },
    ],
  },
  "next-batas": {
    kind: "branch",
    title: "Di mana komponen berjalan",
    caption: "Mulai dari server; pindah ke client hanya untuk yang interaktif.",
    input: "Apakah butuh state, event, atau API browser?",
    arms: [
      { when: "Tidak", then: "Server Component: boleh membaca database", tone: "own" },
      { when: "Ya", then: "'use client' pada bagian itu saja", tone: "borrow" },
    ],
  },
  "pg-indeks": {
    kind: "branch",
    title: "Indeks (pelanggan_id, dibuat)",
    caption: "Urutan kolom menentukan query mana yang terbantu.",
    input: "CREATE INDEX ON pesanan (pelanggan_id, dibuat)",
    arms: [
      { when: "WHERE pelanggan_id = 7", then: "terbantu", tone: "own" },
      { when: "WHERE pelanggan_id = 7 ORDER BY dibuat", then: "paling cocok", tone: "own" },
      { when: "WHERE dibuat = '2026-01-01'", then: "kurang terbantu", tone: "warn" },
    ],
  },
  "redis-ttl": {
    kind: "chain",
    title: "Umur sebuah key",
    caption: "Setelah waktunya habis, key diperlakukan tidak ada.",
    steps: [
      { label: "SET sesi EX 60", tone: "active" },
      { label: "TTL: 60 … 1", tone: "own" },
      { label: "GET: (nil)", tone: "idle" },
    ],
  },
  "redis-cache": {
    kind: "branch",
    title: "Cache-aside",
    caption: "Database hanya ditanya saat cache kosong.",
    input: "GET produk:7",
    arms: [
      { when: "ada", then: "langsung balas", tone: "own" },
      { when: "(nil)", then: "baca database, SET dengan EX, lalu balas", tone: "borrow" },
    ],
  },
  "mongo-pipeline": {
    kind: "chain",
    title: "Dokumen mengalir lewat tahapan",
    caption: "Setiap tahap menerima keluaran tahap sebelumnya.",
    steps: [
      { label: "Koleksi", tone: "idle" },
      { label: "$match", tone: "borrow" },
      { label: "$sort", tone: "active" },
      { label: "$limit", tone: "own" },
    ],
  },
  "dsa-linked-list": {
    kind: "chain",
    title: "Linked list",
    caption: "Setiap node hanya tahu node berikutnya.",
    steps: [
      { label: "kepala: 1", tone: "active" },
      { label: "2", tone: "own" },
      { label: "3", tone: "own" },
      { label: "null", tone: "idle" },
    ],
  },
  "dsa-merge": {
    kind: "chain",
    title: "Merge sort pada [5, 2, 4, 1]",
    caption: "Dibagi sampai satu elemen, lalu digabung terurut.",
    steps: [
      { label: "[5,2,4,1]", tone: "idle" },
      { label: "[5,2] [4,1]", tone: "borrow" },
      { label: "[2,5] [1,4]", tone: "active" },
      { label: "[1,2,4,5]", tone: "own" },
    ],
  },
  "api-bola": {
    kind: "branch",
    title: "Periksa kepemilikan, bukan hanya login",
    caption: "Login membuktikan identitas, belum hak atas objek ini.",
    input: "GET /pesanan/1002",
    arms: [
      { when: "pemilik atau admin", then: "200 dengan data", tone: "own" },
      { when: "orang lain", then: "404", tone: "error" },
    ],
  },
  "design-inversi": {
    kind: "branch",
    title: "Inti bergantung pada kontrak",
    caption: "Detail bisa ditukar tanpa mengubah fungsi daftar.",
    input: "daftar() memakai Pengirim",
    arms: [
      { when: "produksi", then: "pengirim email sungguhan", tone: "own" },
      { when: "test", then: "pengirim tiruan", tone: "borrow" },
    ],
  },
  "rust-kompilasi": {
    kind: "chain",
    title: "Dari kode ke program",
    caption: "Kesalahan tertahan di kompilator, sebelum program sempat dijalankan.",
    steps: [
      { label: "main.rs", tone: "idle" },
      { label: "kompilator memeriksa", tone: "borrow" },
      { label: "binary", tone: "own" },
      { label: "dijalankan", tone: "active" },
    ],
  },
  "rust-cargo": {
    kind: "chain",
    title: "Alur kerja dengan Cargo",
    caption: "check paling cepat karena tidak menghasilkan binary.",
    steps: [
      { label: "cargo new", tone: "idle" },
      { label: "cargo check", tone: "borrow" },
      { label: "cargo run", tone: "active" },
      { label: "cargo build --release", tone: "own" },
    ],
  },
  "rust-shadowing": {
    kind: "chain",
    title: "Shadowing membuat variabel baru",
    caption: "Nama sama, variabel berbeda; tipenya boleh berubah.",
    steps: [
      { label: 'let x = "  7 "', tone: "idle" },
      { label: "let x = x.trim()", tone: "borrow" },
      { label: "let x: u32 = x.parse()", tone: "own" },
    ],
  },
  "rust-loop": {
    kind: "branch",
    title: "Memilih perulangan",
    caption: "Gunakan for bila yang diulang adalah isi koleksi atau rentang.",
    input: "Apa yang kamu tahu?",
    arms: [
      { when: "isi koleksi atau rentang", then: "for", tone: "own" },
      { when: "syarat berhenti", then: "while", tone: "borrow" },
      { when: "berhenti dari dalam", then: "loop dan break", tone: "active" },
    ],
  },
  "rust-self": {
    kind: "branch",
    title: "Tiga bentuk self",
    caption: "Pilih yang paling sedikit meminta hak.",
    input: "method dipanggil",
    arms: [
      { when: "&self", then: "hanya membaca", tone: "own" },
      { when: "&mut self", then: "mengubah nilai", tone: "borrow" },
      { when: "self", then: "mengambil ownership", tone: "warn" },
    ],
  },
  "rust-visibilitas": {
    kind: "branch",
    title: "Siapa yang boleh memanggil",
    caption: "Semua item privat sampai diberi pub.",
    input: "dari luar modul toko",
    arms: [
      { when: "pub fn", then: "boleh", tone: "own" },
      { when: "fn tanpa pub", then: "ditolak kompilator", tone: "error" },
      { when: "pub struct, field privat", then: "tipenya terlihat, fieldnya tidak", tone: "warn" },
    ],
  },
  "rust-vector-get": {
    kind: "branch",
    title: "Indeks atau get",
    caption: "get memaksa kasus di luar batas ditangani.",
    input: "v berisi 3 elemen, ambil indeks 10",
    arms: [
      { when: "&v[10]", then: "program panic", tone: "error" },
      { when: "v.get(10)", then: "None", tone: "own" },
    ],
  },
  "rust-entry": {
    kind: "branch",
    title: "entry().or_insert()",
    caption: "Satu jalur untuk key baru maupun lama.",
    input: 'skor.entry("Ani").or_insert(0)',
    arms: [
      { when: "key sudah ada", then: "pinjam nilai lama", tone: "borrow" },
      { when: "key belum ada", then: "sisipkan 0, lalu pinjam", tone: "own" },
    ],
  },
  "rust-test": {
    kind: "chain",
    title: "Yang terjadi saat cargo test",
    caption: "Test berjalan paralel, jadi jangan berbagi keadaan.",
    steps: [
      { label: "kompilasi mode test", tone: "idle" },
      { label: "jalankan paralel", tone: "active" },
      { label: "tangkap output", tone: "borrow" },
      { label: "laporan lulus/gagal", tone: "own" },
    ],
  },
  "rust-capture": {
    kind: "branch",
    title: "Tiga cara menangkap",
    caption: "Kompilator memilih yang paling ringan; move memaksa ownership.",
    input: "closure memakai variabel luar",
    arms: [
      { when: "hanya membaca", then: "pinjam (Fn)", tone: "own" },
      { when: "mengubah", then: "pinjam mutable (FnMut)", tone: "borrow" },
      { when: "memindahkan nilai", then: "ambil ownership (FnOnce)", tone: "warn" },
    ],
  },
  "rust-malas": {
    kind: "chain",
    title: "Tidak ada kerja sampai diminta",
    caption: "map dan filter baru berjalan saat consumer dipanggil.",
    steps: [
      { label: "iter()", tone: "idle" },
      { label: "map (menunggu)", tone: "borrow" },
      { label: "filter (menunggu)", tone: "borrow" },
      { label: "collect() menjalankan", tone: "own" },
    ],
  },
  "rust-pola": {
    kind: "branch",
    title: "match dibaca dari atas",
    caption: "Arm pertama yang cocok menang.",
    input: "match n = 7",
    arms: [
      { when: "0", then: "lewat", tone: "idle" },
      { when: "x @ 1..=9", then: "cocok, x = 7", tone: "own" },
      { when: "_", then: "tidak diperiksa lagi", tone: "idle" },
    ],
  },
  "rust-tdd": {
    kind: "chain",
    title: "Siklus TDD",
    caption: "Ulangi untuk setiap fitur.",
    steps: [
      { label: "tulis test: gagal", tone: "error" },
      { label: "kode secukupnya: lulus", tone: "own" },
      { label: "rapikan", tone: "borrow" },
    ],
  },
  "rust-stderr": {
    kind: "branch",
    title: "Dua jalur keluaran",
    caption: "Pesan error tetap terlihat walau hasil dialihkan ke file.",
    input: "cargo run > hasil.txt",
    arms: [
      { when: "println!", then: "masuk ke hasil.txt", tone: "own" },
      { when: "eprintln!", then: "tetap di layar", tone: "warn" },
    ],
  },
};
