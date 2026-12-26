import { CheckCircle } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { HERO } from './content'
import Reveal from './Reveal'

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-inner">
        <Reveal as="h1" id="hero-title" className="heading-1 hero-title">
          {HERO.headline}
        </Reveal>
        <Reveal as="p" delay={100} className="body-3 hero-sub muted">
          {HERO.subheadline}
        </Reveal>
        <Reveal delay={200} className="hero-actions">
          <Link to="/app" className="btn btn-primary button-lg">
            {HERO.cta}
          </Link>
          <p className="caption-2 muted">{HERO.reassurance}</p>
        </Reveal>
        <Reveal delay={300} as="p" className="hero-proof caption-1">
          <CheckCircle size={20} weight="fill" aria-hidden="true" />
          {HERO.proof}
        </Reveal>
        <Reveal delay={400} as="figure" className="hero-visual">
          <div className="frame">
            <img className="shot-dark" src="/routeit-app-dark.png" width="1280" height="760" alt={HERO.imageAlt} />
            <img className="shot-light" src="/routeit-app-light.png" width="1280" height="760" alt={HERO.imageAlt} />
          </div>
          <figcaption className="hero-caption">
            <span className="caption-2 muted">{HERO.caption}</span>
            <ul className="legend">
              {HERO.legend.map(({ tone, label }) => (
                <li key={tone} className="caption-1">
                  <span className={`legend-swatch ${tone}`} aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          </figcaption>
        </Reveal>
      </div>
    </section>
  )
}
