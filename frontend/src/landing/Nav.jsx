import { Moon, Sun } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BrandMark from './BrandMark'

const LINKS = [
  { id: 'benefits', label: 'Benefits' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'faq', label: 'FAQ' },
]

export default function Nav({ isHome, theme, onToggleTheme }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const prefix = isHome ? '' : '/'
  const close = () => setOpen(false)

  useEffect(() => {
    if (!isHome || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) =>
          setActive((current) => {
            if (entry.isIntersecting) return entry.target.id
            return current === entry.target.id ? '' : current
          }),
        ),
      { rootMargin: '-40% 0px -55% 0px' },
    )
    LINKS.forEach(({ id }) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })
    return () => observer.disconnect()
  }, [isHome])

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  const themeLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'

  return (
    <>
      <nav className="nav" aria-label="Main">
        <Link to="/" className="nav-brand title-3" onClick={close}>
          <BrandMark />
          Routeit
        </Link>
        <ul className="nav-links">
          {LINKS.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`${prefix}#${id}`}
                className="nav-link body-5"
                aria-current={active === id ? 'true' : undefined}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="icon-button" onClick={onToggleTheme} aria-label={themeLabel}>
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <Link to="/app" className="btn btn-primary button-sm nav-cta">
          Open the app
        </Link>
        <button
          type="button"
          className={`icon-button menu-toggle ${open ? 'is-open' : ''}`}
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          <span className="menu-line" />
          <span className="menu-line" />
        </button>
      </nav>
      <div id="mobile-menu" className={`menu-panel ${open ? 'is-open' : ''}`}>
        <ul>
          {LINKS.map(({ id, label }, index) => (
            <li key={id} style={{ '--i': index }}>
              <a href={`${prefix}#${id}`} className="menu-link heading-5" onClick={close}>
                {label}
              </a>
            </li>
          ))}
          <li style={{ '--i': LINKS.length }}>
            <Link to="/app" className="btn btn-primary button-lg" onClick={close}>
              Open the app
            </Link>
          </li>
        </ul>
      </div>
    </>
  )
}
