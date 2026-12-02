/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // A strict script-src would need per-request nonces (inline theme script, JSON-LD); these directives are safe today.
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
]

const nextConfig = {
  output: "standalone",
  // Keep optimization on for LCP; standalone still works with the image optimizer in Node.
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // node:sqlite is Node built-in; keep it out of the bundler.
  serverExternalPackages: [],
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Personal / admin data must never be cached by browsers or proxies.
      { source: "/api/:group(auth|admin|orders|tickets|partner-requests)/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ]
  },
}

export default nextConfig
