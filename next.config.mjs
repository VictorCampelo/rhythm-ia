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
  // Configurações para desenvolvimento com ngrok
  experimental: {
    serverComponentsExternalPackages: ['@auth/mongodb-adapter'],
  },
  // Suprimir warnings de hidratação causados por extensões do navegador
  reactStrictMode: false,
}

export default nextConfig
