import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/noto-sans-sc'
import '@fontsource/zcool-kuaile'
import './globals.css'
export const metadata: Metadata = {
  title: 'Kitty Café',
  description: 'Serve treats, care for kittens and run your own cat café.',
}
export const viewport: Viewport = { themeColor: '#fff1d5' }
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
