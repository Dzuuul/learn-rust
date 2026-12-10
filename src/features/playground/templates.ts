export type Template = { id: string; label: string; code: string };

export const TEMPLATES: Template[] = [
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

export const DEFAULT_TEMPLATE = TEMPLATES[0];
