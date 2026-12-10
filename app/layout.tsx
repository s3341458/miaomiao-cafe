import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/noto-sans-sc'
import '@fontsource/zcool-kuaile'
import './globals.css'
export const metadata: Metadata = {
  title: '猫猫咖啡馆',
  description: '当一天小店长，做甜点、照顾猫咪，经营自己的猫猫咖啡馆。',
}
export const viewport: Viewport = { themeColor: '#fff1d5' }
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
