// URL pública del sitio, necesaria para links absolutos (og:image, hreflang,
// sitemap). Orden: variable propia → dominio de producción de Vercel → local.
// Si usás dominio propio, definí NEXT_PUBLIC_SITE_URL en Vercel
const raw =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const siteUrl = raw.replace(/\/+$/, "");
