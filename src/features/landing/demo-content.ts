/** Contoh error E0382 yang ditampilkan di beranda. Output diambil apa adanya dari rustc stable. */
export const BROKEN_CODE = `fn panjang(s: String) -> usize {
    s.len()
}

fn main() {
    let nama = String::from("Ferris");
    let n = panjang(nama);
    println!("{nama} punya {n} huruf");
}`;

export const FIXED_CODE = `fn panjang(s: &str) -> usize {
    s.len()
}

fn main() {
    let nama = String::from("Ferris");
    let n = panjang(&nama);
    println!("{nama} punya {n} huruf");
}`;

export const COMPILER_ERROR = `error[E0382]: borrow of moved value: \`nama\`
 --> src/main.rs:8:16
  |
6 |     let nama = String::from("Ferris");
  |         ---- move occurs because \`nama\` has type \`String\`, which does not implement the \`Copy\` trait
7 |     let n = panjang(nama);
  |                     ---- value moved here
8 |     println!("{nama} punya {n} huruf");
  |                ^^^^ value borrowed here after move

For more information about this error, try \`rustc --explain E0382\`.`;

export const FIXED_OUTPUT = "Ferris punya 6 huruf";
