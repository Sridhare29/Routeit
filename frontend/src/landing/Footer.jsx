import { Link, NavLink } from 'react-router-dom'
import BrandMark from './BrandMark'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Link to="/" className="nav-brand title-3">
            <BrandMark />
            Routeit
          </Link>
          <p className="caption-2 muted">Live traffic, delays and potholes for your drive to work.</p>
        </div>
        <ul className="footer-links">
          <li>
            <Link to="/app" className="footer-link body-5">
              Open the app
            </Link>
          </li>
          <li>
            <NavLink to="/privacy" className="footer-link body-5">
              Privacy policy
            </NavLink>
          </li>
          <li>
            <NavLink to="/terms" className="footer-link body-5">
              Terms of use
            </NavLink>
          </li>
        </ul>
      </div>
      <p className="container caption-2 muted footer-note">
        Route and map data from Google Maps Platform.
      </p>
    </footer>
  )
}
