import Footer from './Footer'
import Nav from './Nav'
import { useBodyBackground, useTheme } from './useTheme'

export default function SiteShell({ isHome = false, children }) {
  const [theme, toggleTheme] = useTheme()
  useBodyBackground(theme)

  return (
    <div className="lp" data-theme={theme}>
      <a className="skip-link button-sm" href="#main">
        Skip to content
      </a>
      <Nav isHome={isHome} theme={theme} onToggleTheme={toggleTheme} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  )
}
