import type { NextConfig } from 'next'
const config: NextConfig = {
  ...(process.env.CAFE_EXPORT === '1' ? { output: 'export' as const } : {}),
  devIndicators: false,
  turbopack: { root: process.cwd() },
}
export default config
