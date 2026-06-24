import type { Metadata } from 'next'
import { Rubik, Manrope } from 'next/font/google'
import './globals.css'

const rubik = Rubik({ subsets: ['latin', 'cyrillic'], variable: '--font-rubik', display: 'swap' })
const manrope = Manrope({ subsets: ['latin', 'cyrillic'], variable: '--font-manrope', display: 'swap' })

export const metadata: Metadata = {
  title: 'Scoring System — AI Academy Asia',
  description: 'Зээлийн оноо тооцоолох систем',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn" className={`h-full ${rubik.variable} ${manrope.variable}`}>
      <body className="h-full">{children}</body>
    </html>
  )
}
