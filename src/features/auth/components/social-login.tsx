import { connection } from "next/server";
import { enabledSocialProviders } from "../social-providers";
import { SocialButtons } from "./social-buttons";

/**
 * Tombol login Google/GitHub. Dibaca saat request, bukan saat build, karena kredensial OAuth
 * hanya ada di environment server produksi. Tanpa kredensial, tidak ada tombol yang tampil.
 */
export async function SocialLogin() {
  await connection();
  const providers = enabledSocialProviders();
  if (providers.length === 0) return null;
  return <SocialButtons providers={providers} />;
}
