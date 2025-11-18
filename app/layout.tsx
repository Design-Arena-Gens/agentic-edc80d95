import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Event Staffing Manager',
  description: 'AI-powered event staffing prediction and management',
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
