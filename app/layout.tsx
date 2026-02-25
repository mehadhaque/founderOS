import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'

const geist = Geist({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'FounderOS — AI Tools for Startup Founders',
  description: 'Your AI-powered operating system for building a startup. 26 tools to go from idea to traction.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={geist.className}>
        {children}
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  )
}
