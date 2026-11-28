/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  // Keep optimization on for LCP; standalone still works with the image optimizer in Node.
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // node:sqlite is Node built-in; keep it out of the bundler.
  serverExternalPackages: [],
}

export default nextConfig
