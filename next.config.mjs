/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  // Keep optimization on for LCP; standalone still works with the image optimizer in Node.
  images: {
    formats: ["image/avif", "image/webp"],
  },
}

export default nextConfig
