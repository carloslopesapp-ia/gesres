import { headers } from "next/headers";

/** URL base do site (ex.: https://gesres.carloslopesapp.workers.dev). */
export async function origem() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
