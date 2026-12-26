import Hero from './Hero'
import { Benefits, Faq, FinalCta, HowItWorks, ProblemSolution, Proof } from './Sections'
import SiteShell from './SiteShell'
import TaglineReveal from './TaglineReveal'
import { FAQ, SITE } from './content'
import { usePageMeta } from './usePageMeta'

const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.items.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
}

export default function LandingPage() {
  usePageMeta({ title: SITE.title, description: SITE.description, jsonLd: FAQ_SCHEMA })

  return (
    <SiteShell isHome>
      <Hero />
      <TaglineReveal />
      <ProblemSolution />
      <Benefits />
      <HowItWorks />
      <Proof />
      <Faq />
      <FinalCta />
    </SiteShell>
  )
}
