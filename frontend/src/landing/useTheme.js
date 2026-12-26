import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'routeit-theme'

function initialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // Storage can be unavailable; fall back to the system preference.
  }
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

const PAGE_BACKGROUND = { dark: '#181818', light: '#FFFFFF' }

export function useBodyBackground(theme) {
  useEffect(() => {
    const previous = document.body.style.backgroundColor
    document.body.style.backgroundColor = PAGE_BACKGROUND[theme]
    return () => {
      document.body.style.backgroundColor = previous
    }
  }, [theme])
}

export function useTheme() {
  const [theme, setTheme] = useState(initialTheme)

  const choose = useCallback((next) => {
    setTheme(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // The choice still applies for this visit.
    }
  }, [])

  const toggle = useCallback(() => choose(theme === 'dark' ? 'light' : 'dark'), [choose, theme])

  return [theme, toggle, choose]
}
