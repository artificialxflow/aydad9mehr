/** آدرس عمومی سایت برای callback زیبال (بدون اسلش انتها) */
export function getPublicSiteBase(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "https://aydad.ir");
  return raw.replace(/\/$/, "");
}