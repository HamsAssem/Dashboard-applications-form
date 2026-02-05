import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Applications Dashboard',
  description: 'View and manage job applications',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
