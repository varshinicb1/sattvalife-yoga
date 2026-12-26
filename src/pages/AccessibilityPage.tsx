import { Link } from 'react-router'
import PolicyPage from '@/components/PolicyPage'
import { useCmsContent, whatsappHref } from '@/hooks/useCmsContent'

const DONE = [
  'Text and buttons meet WCAG 2.2 AA contrast on every background.',
  'The whole site can be used with a keyboard, and focus is always visible.',
  'Headings, landmarks and form labels are marked up for screen readers.',
  'Animation is reduced automatically if your device asks for less motion.',
  'Tap targets are at least 24px, and the site is built for phones first.',
  'Images that carry meaning have text alternatives.',
]

const LIMITS = [
  'Payment is completed on Stripe’s own checkout pages, which we do not control.',
  'We have not yet published step-free access details for each venue.',
  'The site has been tested in Chrome and in Safari’s engine, but not yet with a screen reader end to end.',
]

export default function AccessibilityPage() {
  const { settings } = useCmsContent()

  return (
    <PolicyPage
      path="/accessibility"
      title="Accessibility statement"
      intro="Yoga here is for every body, and the website should be too. This is where we are, honestly, and how to tell us when we fall short."
      updated="Last reviewed: September 2026"
    >
      <section>
        <h2>What we have done</h2>
        <ul>
          {DONE.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Where we fall short</h2>
        <ul>
          {LIMITS.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>In class</h2>
        <p>
          Every pose is adapted for the person in front of us, and props are provided. If you have an injury, a condition, or anything that would make a class easier for you, tell us on the{' '}
          <Link to="/registration" className="link-underline font-semibold">registration form</Link> or message us before you come.
        </p>
      </section>

      <section>
        <h2>Tell us about a problem</h2>
        <p>
          If something on this site is hard to use, we want to know.{' '}
          <a href={`mailto:${settings.contactEmail}`} className="link-underline font-semibold">
            {settings.contactEmail}
          </a>{' '}
          or{' '}
          <a href={whatsappHref(settings.whatsappNumber)} target="_blank" rel="noreferrer" className="link-underline font-semibold">
            message us on WhatsApp
          </a>
          . We aim to reply within a few days and will tell you what we can fix and when.
        </p>
      </section>
    </PolicyPage>
  )
}
