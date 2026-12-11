/**
 * Sebelum platform punya banyak kursus, materi Rust tinggal di /belajar/<modul>/... serta
 * /cheatsheet dan /glosarium. URL lama itu dialihkan permanen ke lokasi barunya di bawah
 * /belajar/rust supaya tautan, bookmark, dan hasil mesin pencari tetap berfungsi.
 *
 * Daftar ini sengaja dibekukan: isinya modul yang sudah punya URL sebelum perpindahan,
 * bukan modul yang ditambahkan sesudahnya.
 */
export const LEGACY_RUST_MODULE_SLUGS = [
  "pengenalan",
  "dasar",
  "ownership",
  "struct",
  "enum",
  "modul",
  "koleksi",
  "error-handling",
  "generics-trait-lifetime",
  "testing",
  "closure-iterator",
  "smart-pointer",
  "concurrency",
  "async",
  "fitur-lanjutan",
  "proyek-cli",
];

export const legacyRedirects = [
  ...LEGACY_RUST_MODULE_SLUGS.map((slug) => ({
    source: `/belajar/${slug}/:path*`,
    destination: `/belajar/rust/${slug}/:path*`,
    permanent: true,
  })),
  { source: "/cheatsheet", destination: "/belajar/rust/cheatsheet", permanent: true },
  { source: "/glosarium", destination: "/belajar/rust/glosarium", permanent: true },
];
