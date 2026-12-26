import { Clock, Microphone, Plus, TrafficSignal, WarningDiamond } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { BENEFITS, FAQ, FINAL_CTA, HERO, PROBLEM, PROOF, STEPS } from './content'
import Reveal from './Reveal'

const ICONS = {
  clock: Clock,
  traffic: TrafficSignal,
  microphone: Microphone,
  warning: WarningDiamond,
}

export function ProblemSolution() {
  return (
    <section className="section" aria-labelledby="problem-title">
      <div className="container">
        <Reveal as="h2" id="problem-title" className="heading-3 section-title">
          {PROBLEM.heading}
        </Reveal>
        <div className="grid grid-2">
          {[PROBLEM.problem, PROBLEM.solution].map((item, index) => (
            <Reveal key={item.title} delay={index * 100} className="card">
              <h3 className="title-2">{item.title}</h3>
              <p className="body-3 muted">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Benefits() {
  return (
    <section id="benefits" className="section" aria-labelledby="benefits-title">
      <div className="container">
        <div className="section-head">
          <Reveal as="h2" id="benefits-title" className="heading-3">
            {BENEFITS.heading}
          </Reveal>
          <Reveal as="p" delay={100} className="body-3 muted">
            {BENEFITS.intro}
          </Reveal>
        </div>
        <div className="grid grid-2">
          {BENEFITS.items.map(({ icon, title, text }, index) => {
            const Icon = ICONS[icon]
            return (
              <Reveal key={title} delay={(index % 2) * 100} className="card">
                <Icon size={32} aria-hidden="true" />
                <h3 className="heading-6">{title}</h3>
                <p className="body-3 muted">{text}</p>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="section" aria-labelledby="how-title">
      <div className="container">
        <Reveal as="h2" id="how-title" className="heading-3 section-title">
          {STEPS.heading}
        </Reveal>
        <ol className="grid grid-3 steps">
          {STEPS.items.map(({ title, text }, index) => (
            <Reveal as="li" key={title} delay={index * 100} className="card">
              <span className="caption-3 step-number">Step {index + 1}</span>
              <h3 className="heading-6">{title}</h3>
              <p className="body-3 muted">{text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Proof() {
  return (
    <section className="section" aria-labelledby="proof-title">
      <div className="container">
        <div className="section-head">
          <Reveal as="h2" id="proof-title" className="heading-3">
            {PROOF.heading}
          </Reveal>
          <Reveal as="p" delay={100} className="body-3 muted">
            {PROOF.intro}
          </Reveal>
        </div>
        <div className="grid grid-3">
          {PROOF.items.map(({ quote, author }, index) => (
            <Reveal as="figure" key={`${author}-${index}`} delay={index * 100} className="card quote">
              <blockquote className="body-2">{quote}</blockquote>
              <figcaption className="caption-1 muted">{author}</figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Faq() {
  return (
    <section id="faq" className="section" aria-labelledby="faq-title">
      <div className="container faq">
        <Reveal as="h2" id="faq-title" className="heading-3 section-title">
          {FAQ.heading}
        </Reveal>
        <Reveal className="faq-list">
          {FAQ.items.map(({ q, a }) => (
            <details key={q} className="faq-item">
              <summary className="title-2">
                <span>{q}</span>
                <Plus className="faq-icon" size={20} aria-hidden="true" />
              </summary>
              <p className="body-3 muted faq-answer">{a}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  )
}

export function FinalCta() {
  return (
    <section className="section" aria-labelledby="final-title">
      <div className="container">
        <Reveal className="final">
          <h2 id="final-title" className="heading-3">
            {FINAL_CTA.heading}
          </h2>
          <p className="body-3 muted">{FINAL_CTA.text}</p>
          <Link to="/app" className="btn btn-primary button-lg">
            {HERO.cta}
          </Link>
          <p className="caption-2 muted">{HERO.reassurance}</p>
        </Reveal>
      </div>
    </section>
  )
}
