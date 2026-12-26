import { Link } from 'react-router-dom'
import { LEGAL } from './content'
import SiteShell from './SiteShell'
import { usePageMeta } from './usePageMeta'

export default function LegalPage({ kind }) {
  const page = LEGAL[kind]
  usePageMeta({ title: `${page.title} | Routeit`, description: page.description })

  return (
    <SiteShell>
      <article className="page">
        <div className="container page-inner">
          <Link to="/" className="back-link body-5">
            Back to home
          </Link>
          <h1 className="heading-3">{page.title}</h1>
          <p className="caption-2 muted">Last updated {page.updated}</p>
          {page.sections.map(({ heading, text }) => (
            <section key={heading}>
              <h2 className="heading-6">{heading}</h2>
              <p className="body-3 muted">{text}</p>
            </section>
          ))}
        </div>
      </article>
    </SiteShell>
  )
}
