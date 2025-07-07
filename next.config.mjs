/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "pub-910b3da1cdd44fafb3542c1f1d652333.r2.dev",
        port: "",
        pathname: "**",
      },
    ],
  },
  // Configurações para ngrok
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
        ],
      },
    ]
  },
  // Suprimir warnings de hidratação causados por extensões do navegador
  reactStrictMode: false,
  env: {
    MONGODB_URI: process.env.MONGODB_URI,
    MONGODB_DB: process.env.MONGODB_DB,
  },
  experimental: {
    serverComponentsExternalPackages: ["@react-email/components"],
  },
}

export default nextConfig
