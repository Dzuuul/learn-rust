const ORDERED_NAME = /^(\d+)-(.+)$/;

/** "03-ownership" -> { order: 3, slug: "ownership" }. Nomor di nama file menentukan urutan. */
export function parseOrderedName(name: string): { order: number; slug: string } {
  const match = ORDERED_NAME.exec(name);
  if (!match) {
    throw new Error(`Nama "${name}" harus diawali nomor urut, contoh: "01-${name}".`);
  }
  return { order: Number(match[1]), slug: match[2] };
}
