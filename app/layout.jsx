import './globals.css'

export const metadata = {
  title: 'EditWave — Find the edit, feel the track',
  description: 'A home for music edits and the people who make them.'
}

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>
}
