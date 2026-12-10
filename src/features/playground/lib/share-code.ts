/**
 * Kode playground dibagikan lewat fragment URL (#kode=...), dikompresi deflate lalu
 * di-encode base64url. Tidak ada yang disimpan di server.
 */
export const SHARE_PARAM = "kode";

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function transform(
  bytes: Uint8Array<ArrayBuffer>,
  stream: CompressionStream | DecompressionStream,
) {
  const output = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(output).arrayBuffer());
}

export async function encodeCode(code: string): Promise<string> {
  const compressed = await transform(
    new TextEncoder().encode(code),
    new CompressionStream("deflate-raw"),
  );
  return toBase64Url(compressed);
}

export async function decodeCode(encoded: string): Promise<string> {
  const bytes = await transform(
    fromBase64Url(encoded) as Uint8Array<ArrayBuffer>,
    new DecompressionStream("deflate-raw"),
  );
  return new TextDecoder().decode(bytes);
}

export function readSharedParam(hash: string): string | null {
  return new URLSearchParams(hash.replace(/^#/, "")).get(SHARE_PARAM);
}
