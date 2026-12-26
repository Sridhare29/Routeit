import { Link } from 'react-router-dom'
import { NOT_FOUND } from './content'
import SiteShell from './SiteShell'
import { usePageMeta } from './usePageMeta'

export default function NotFound() {
  usePageMeta({ title: `${NOT_FOUND.title} | Routeit`, description: NOT_FOUND.text })

  return (
    <SiteShell>
      <section className="page">
        <div className="container page-inner">
          <p className="caption-3 muted">Error 404</p>
          <h1 className="heading-3">{NOT_FOUND.title}</h1>
          <p className="body-3 muted">{NOT_FOUND.text}</p>
          <div>
            <Link to="/" className="btn btn-primary button-md">
              Back to home
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  )
}
