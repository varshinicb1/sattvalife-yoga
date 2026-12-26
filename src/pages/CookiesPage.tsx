import { Link } from 'react-router'
import PolicyPage from '@/components/PolicyPage'

/**
 * Written to match what the site actually does today: no analytics key is
 * configured, so no non-essential cookies are set. Revisit if analytics is enabled.
 */
export default function CookiesPage() {
  return (
    <PolicyPage
      path="/cookies"
      title="Cookies on this site"
      intro="The short version: we do not use advertising or tracking cookies, and nothing non-essential is stored without your say so."
      updated="Last updated: December 2026"
    >
      <section>
        <h2>What we store</h2>
        <p>
          When you choose whether to accept optional analytics, we save that choice in your browser’s local storage so we do not ask again. It stays on your device, and we cannot read it from our side.
        </p>
        <p>
          We may also keep a copy of this site’s latest text and timetable there, so pages open with up-to-date details. It holds nothing about you.
        </p>
      </section>

      <section>
        <h2>Analytics</h2>
        <p>
          Optional, privacy-friendly analytics help us see which pages are useful. They only load if you accept, and they are switched off entirely at the moment. If you accept and change your mind, clear this site’s data in your browser settings and you will be asked again.
        </p>
      </section>

      <section>
        <h2>Payments</h2>
        <p>
          Bookings are taken on Stripe’s own secure checkout pages. Stripe sets its own cookies there to process the payment and prevent fraud. We never see or store your card details. Stripe’s privacy notice explains what it collects.
        </p>
      </section>

      <section>
        <h2>The map</h2>
        <p>
          The map on our contact page comes from Google. It only loads if you press Show the map, and Google may then set its own cookies.
        </p>
      </section>

      <section>
        <h2>Links to other sites</h2>
        <p>
          Buttons to WhatsApp, Instagram, Facebook and Google Maps take you to those services, which set their own cookies once you arrive. We have no control over those.
        </p>
      </section>

      <p>
        Questions about any of this? <Link to="/contact" className="link-underline font-semibold">Contact us</Link>, or read our{' '}
        <Link to="/privacy" className="link-underline font-semibold">privacy policy</Link>.
      </p>
    </PolicyPage>
  )
}
