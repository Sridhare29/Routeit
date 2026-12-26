import { useEffect, useRef } from 'react'
import { TAGLINE } from './content'

// Each word moves from a muted tone to full color as it crosses the trigger line.
export default function TaglineReveal() {
  const containerRef = useRef(null)
  const words = TAGLINE.split(' ')

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    const nodes = container.querySelectorAll('.tagline-word')
    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach((node) => node.classList.add('is-on'))
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          // Words already scrolled past the top never intersect, so count them as reached.
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            entry.target.classList.add('is-on')
            observer.unobserve(entry.target)
          }
        }),
      { rootMargin: '0px 0px -40% 0px' },
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  return (
    <section className="section tagline" aria-label="Our promise">
      <div className="container">
        <h2 ref={containerRef} className="heading-2 tagline-text">
          {words.map((word, index) => (
            <span key={`${word}-${index}`} className="tagline-word">
              {word}{' '}
            </span>
          ))}
        </h2>
      </div>
    </section>
  )
}
