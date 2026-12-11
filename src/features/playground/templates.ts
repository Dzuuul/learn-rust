export type Template = { id: string; label: string; code: string };

export const RUST_TEMPLATES: Template[] = [
  {
    id: "halo",
    label: "Halo, dunia",
    code: `fn main() {
    let nama = "Ferris";
    println!("Halo, {nama}!");
}
`,
  },
  {
    id: "struct",
    label: "Struct dan method",
    code: `#[derive(Debug)]
struct Persegi {
    sisi: f64,
}

impl Persegi {
    fn luas(&self) -> f64 {
        self.sisi * self.sisi
    }
}

fn main() {
    let p = Persegi { sisi: 3.5 };
    println!("{p:?} memiliki luas {:.2}", p.luas());
}
`,
  },
  {
    id: "iterator",
    label: "Iterator",
    code: `fn main() {
    let angka = vec![3, 8, 1, 9, 4, 6];

    let genap_dikuadratkan: Vec<i32> = angka
        .iter()
        .filter(|n| *n % 2 == 0)
        .map(|n| n * n)
        .collect();

    println!("{genap_dikuadratkan:?}");
}
`,
  },
  {
    id: "result",
    label: "Error handling",
    code: `use std::num::ParseIntError;

fn jumlahkan(a: &str, b: &str) -> Result<i32, ParseIntError> {
    let x: i32 = a.trim().parse()?;
    let y: i32 = b.trim().parse()?;
    Ok(x + y)
}

fn main() {
    match jumlahkan("40", " 2") {
        Ok(total) => println!("Total: {total}"),
        Err(e) => println!("Gagal: {e}"),
    }
    println!("{:?}", jumlahkan("4O", "2"));
}
`,
  },
];

/** Tabel contoh yang dibuat ulang setiap kali query playground dijalankan. */
export const SAMPLE_SQL = `CREATE TABLE pelanggan (
  id integer PRIMARY KEY,
  nama text NOT NULL,
  kota text NOT NULL
);
CREATE TABLE produk (
  id integer PRIMARY KEY,
  nama text NOT NULL,
  kategori text NOT NULL,
  harga integer NOT NULL,
  stok integer NOT NULL
);
CREATE TABLE pesanan (
  id integer PRIMARY KEY,
  pelanggan_id integer NOT NULL REFERENCES pelanggan (id),
  produk_id integer NOT NULL REFERENCES produk (id),
  jumlah integer NOT NULL,
  tanggal date NOT NULL
);
INSERT INTO pelanggan VALUES
  (1, 'Ani', 'Bandung'), (2, 'Budi', 'Jakarta'), (3, 'Citra', 'Surabaya'), (4, 'Dewi', 'Bandung');
INSERT INTO produk VALUES
  (1, 'Kopi Gayo', 'minuman', 45000, 12),
  (2, 'Teh Melati', 'minuman', 18000, 0),
  (3, 'Keripik Singkong', 'camilan', 15000, 30),
  (4, 'Dodol Garut', 'camilan', 35000, 5),
  (5, 'Sambal Roa', 'bumbu', 52000, 8);
INSERT INTO pesanan VALUES
  (1, 1, 1, 2, '2026-01-05'), (2, 1, 3, 4, '2026-01-06'), (3, 2, 4, 1, '2026-01-06'),
  (4, 3, 1, 1, '2026-01-07'), (5, 3, 5, 2, '2026-01-08'), (6, 2, 3, 3, '2026-01-09');`;

export const SQL_TEMPLATES: Template[] = [
  {
    id: "saring",
    label: "Menyaring dan mengurutkan",
    code: `SELECT nama, kategori, harga
FROM produk
WHERE stok > 0
ORDER BY harga DESC;
`,
  },
  {
    id: "join",
    label: "JOIN tiga tabel",
    code: `SELECT ps.tanggal, pl.nama AS pelanggan, pr.nama AS produk,
       ps.jumlah * pr.harga AS total
FROM pesanan ps
JOIN pelanggan pl ON pl.id = ps.pelanggan_id
JOIN produk pr ON pr.id = ps.produk_id
ORDER BY ps.tanggal, ps.id;
`,
  },
  {
    id: "agregasi",
    label: "Total belanja per pelanggan",
    code: `-- LEFT JOIN: Dewi belum pernah memesan, tetapi tetap muncul.
SELECT pl.nama,
       COUNT(ps.id) AS jumlah_pesanan,
       COALESCE(SUM(ps.jumlah * pr.harga), 0) AS total_belanja
FROM pelanggan pl
LEFT JOIN pesanan ps ON ps.pelanggan_id = pl.id
LEFT JOIN produk pr ON pr.id = ps.produk_id
GROUP BY pl.nama
ORDER BY total_belanja DESC;
`,
  },
  {
    id: "window",
    label: "CTE dan window function",
    code: `WITH penjualan AS (
  SELECT pr.kategori, pr.nama, SUM(ps.jumlah) AS terjual
  FROM produk pr
  JOIN pesanan ps ON ps.produk_id = pr.id
  GROUP BY pr.kategori, pr.nama
)
SELECT kategori, nama, terjual,
       RANK() OVER (PARTITION BY kategori ORDER BY terjual DESC) AS peringkat
FROM penjualan
ORDER BY kategori, peringkat;
`,
  },
];

export const TS_TEMPLATES: Template[] = [
  {
    id: "tipe",
    label: "Tipe dan fungsi",
    code: `type Produk = {
  nama: string;
  harga: number;
  stok: number;
};

const daftar: Produk[] = [
  { nama: "Kopi", harga: 45000, stok: 12 },
  { nama: "Teh", harga: 18000, stok: 0 },
  { nama: "Keripik", harga: 15000, stok: 30 },
];

function tersedia(produk: Produk[]): string[] {
  return produk.filter((p) => p.stok > 0).map((p) => p.nama);
}

console.log(tersedia(daftar));
`,
  },
  {
    id: "union",
    label: "Union dan narrowing",
    code: `type Hasil = { ok: true; nilai: number } | { ok: false; pesan: string };

function bagi(a: number, b: number): Hasil {
  if (b === 0) return { ok: false, pesan: "tidak bisa membagi dengan nol" };
  return { ok: true, nilai: a / b };
}

const pasangan: [number, number][] = [
  [10, 4],
  [5, 0],
];

for (const [a, b] of pasangan) {
  const hasil = bagi(a, b);
  // Setelah hasil.ok diperiksa, TypeScript tahu field mana yang ada.
  console.log(hasil.ok ? \`\${a} / \${b} = \${hasil.nilai}\` : \`Gagal: \${hasil.pesan}\`);
}
`,
  },
  {
    id: "generic",
    label: "Generic",
    code: `function kelompokkan<T, K extends string>(daftar: T[], kunci: (item: T) => K) {
  const hasil = {} as Record<K, T[]>;
  for (const item of daftar) {
    (hasil[kunci(item)] ??= []).push(item);
  }
  return hasil;
}

const kata = ["apel", "anggur", "belimbing", "ceri", "cempedak"];
console.log(kelompokkan(kata, (k) => k[0] ?? "?"));
`,
  },
  {
    id: "class",
    label: "Interface dan class",
    code: `interface Bentuk {
  nama: string;
  luas(): number;
}

class Persegi implements Bentuk {
  nama = "persegi";
  sisi: number;

  constructor(sisi: number) {
    this.sisi = sisi;
  }

  luas() {
    return this.sisi * this.sisi;
  }
}

class Lingkaran implements Bentuk {
  nama = "lingkaran";
  jariJari: number;

  constructor(jariJari: number) {
    this.jariJari = jariJari;
  }

  luas() {
    return Math.PI * this.jariJari ** 2;
  }
}

const daftar: Bentuk[] = [new Persegi(3), new Lingkaran(2)];
for (const b of daftar) {
  console.log(\`\${b.nama}: \${b.luas().toFixed(2)}\`);
}
`,
  },
];

export const REACT_TEMPLATES: Template[] = [
  {
    id: "penghitung",
    label: "Penghitung dengan useState",
    code: `function App() {
  const [hitungan, setHitungan] = useState(0);

  return (
    <div>
      <p>Tombol diklik {hitungan} kali.</p>
      <button onClick={() => setHitungan(hitungan + 1)}>Tambah</button>
    </div>
  );
}
`,
  },
  {
    id: "daftar",
    label: "Props dan daftar",
    code: `type Produk = { id: number; nama: string; stok: number };

function BarisProduk({ produk }: { produk: Produk }) {
  return (
    <li>
      {produk.nama} {produk.stok === 0 ? "(habis)" : \`(stok \${produk.stok})\`}
    </li>
  );
}

const produk: Produk[] = [
  { id: 1, nama: "Kopi", stok: 12 },
  { id: 2, nama: "Teh", stok: 0 },
  { id: 3, nama: "Keripik", stok: 30 },
];

function App() {
  return (
    <ul>
      {produk.map((p) => (
        <BarisProduk key={p.id} produk={p} />
      ))}
    </ul>
  );
}
`,
  },
  {
    id: "form",
    label: "Input terkendali",
    code: `function App() {
  const [nama, setNama] = useState("");
  const sapaan = nama.trim() ? \`Halo, \${nama.trim()}!\` : "Ketik namamu.";

  return (
    <label>
      Nama{" "}
      <input value={nama} onChange={(e) => setNama(e.target.value)} />
      <p>{sapaan}</p>
    </label>
  );
}
`,
  },
];

const PRODUK_MONGO = `const produk = koleksi([
  { nama: "Kopi Gayo", kategori: "minuman", harga: 45000, stok: 12, tag: ["lokal"] },
  { nama: "Teh Melati", kategori: "minuman", harga: 18000, stok: 0, tag: [] },
  { nama: "Keripik", kategori: "camilan", harga: 15000, stok: 30, tag: ["lokal", "baru"] },
  { nama: "Dodol Garut", kategori: "camilan", harga: 35000, stok: 5, tag: ["oleh-oleh"] },
]);
`;

export const MONGO_TEMPLATES: Template[] = [
  {
    id: "find",
    label: "find dengan filter",
    code: `${PRODUK_MONGO}
console.log(produk.find({ kategori: "camilan", harga: { $gt: 20000 } }));
`,
  },
  {
    id: "proyeksi",
    label: "Operator dan proyeksi",
    code: `${PRODUK_MONGO}
// Produk berlabel "lokal" yang masih ada stoknya, hanya nama dan harganya.
console.log(produk.find({ tag: "lokal", stok: { $gt: 0 } }, { nama: 1, harga: 1 }));
`,
  },
  {
    id: "pipeline",
    label: "Pipeline agregasi",
    code: `${PRODUK_MONGO}
console.log(
  produk.aggregate([
    { $match: { stok: { $gt: 0 } } },
    { $group: { _id: "$kategori", jumlah: { $sum: 1 }, rataHarga: { $avg: "$harga" } } },
    { $sort: { _id: 1 } },
  ]),
);
`,
  },
];

/** Data contoh yang dimuat sebelum perintah playground Redis dijalankan. */
export const SAMPLE_REDIS = `SET sapaan "halo dunia"
HSET pengguna:1 nama Ani kota Bandung poin 120
RPUSH antrean:email ani@contoh.id budi@contoh.id
ZADD papan 120 ani 95 budi 140 citra
SADD tag:kopi lokal premium`;

export const REDIS_TEMPLATES: Template[] = [
  {
    id: "string",
    label: "String dan penghitung",
    code: `GET sapaan
SET kunjungan 0
INCR kunjungan
INCRBY kunjungan 10
GET kunjungan
`,
  },
  {
    id: "struktur",
    label: "Hash, list, dan set",
    code: `HGETALL pengguna:1
HINCRBY pengguna:1 poin 5
LRANGE antrean:email 0 -1
LPOP antrean:email
SMEMBERS tag:kopi
SISMEMBER tag:kopi lokal
`,
  },
  {
    id: "papan",
    label: "Papan peringkat (sorted set)",
    code: `ZADD papan 110 dewi
ZINCRBY papan 30 budi
ZRANGE papan 0 -1 REV WITHSCORES
ZRANK papan ani
`,
  },
  {
    id: "expire",
    label: "Kedaluwarsa (TTL)",
    code: `SET sesi:abc aktif
EXPIRE sesi:abc 60
TTL sesi:abc
# @tunggu memajukan jam simulator, dalam detik
@tunggu 61
GET sesi:abc
`,
  },
];

export const GIT_TEMPLATES: Template[] = [
  {
    id: "commit",
    label: "Commit pertama",
    code: `git init
echo "# Toko Kopi" > README.md
git status
git add README.md
git commit -m "Tambah README"
git log --oneline
`,
  },
  {
    id: "branch",
    label: "Branch dan merge",
    code: `git init
echo "halo" > app.txt
git add app.txt
git commit -m "Versi awal"
git switch -c fitur-sapaan
echo "halo, dunia" > app.txt
git commit -am "Sapaan lebih lengkap"
git switch main
git merge fitur-sapaan
git log --oneline
`,
  },
  {
    id: "batal",
    label: "Membatalkan perubahan",
    code: `git init
echo "versi bagus" > catatan.txt
git add catatan.txt
git commit -m "Catatan awal"
echo "salah ketik" > catatan.txt
git diff
git restore catatan.txt
cat catatan.txt
git status
`,
  },
];
