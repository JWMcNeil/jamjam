import localFont from 'next/font/local'

export const schibstedGrotesk = localFont({
  src: [
    { path: '../fonts/schibsted-grotesk-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/schibsted-grotesk-500.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/schibsted-grotesk-600.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/schibsted-grotesk-700.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/schibsted-grotesk-900.woff2', weight: '900', style: 'normal' },
  ],
  variable: '--font-sans',
  display: 'swap',
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
})

// Body text only; headings stay in Schibsted Grotesk.
// Licence (keep alongside the files): ../fonts/timeless-sans/LICENSE.pdf
export const timelessSans = localFont({
  src: [
    { path: '../fonts/timeless-sans/TimelessSansVF.woff2', weight: '300 800', style: 'normal' },
    { path: '../fonts/timeless-sans/TimelessSans-LightItalic.woff2', weight: '300', style: 'italic' },
    {
      path: '../fonts/timeless-sans/TimelessSans-RegularItalic.woff2',
      weight: '400',
      style: 'italic',
    },
  ],
  variable: '--font-body',
  display: 'swap',
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
})

export const jetbrainsMono = localFont({
  preload: false,
  src: [
    { path: '../fonts/jetbrains-mono-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/jetbrains-mono-500.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/jetbrains-mono-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-mono',
  display: 'swap',
  fallback: ['ui-monospace', 'Courier New', 'monospace'],
})
