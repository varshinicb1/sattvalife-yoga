import PolicyPage from '@/components/PolicyPage'

export default function TermsPage() {
  return (
    <PolicyPage path="/terms" title="Terms & Conditions" updated="Last updated: August 2026 · Governed by the Laws of England & Wales">
      <section>
        <h2>1. Agreement to Terms</h2>
        <p>
          These terms and conditions govern your use of the Sattvalife Yoga website and participation in our classes, courses, and corporate wellness sessions in Leicester, UK. By booking a class, purchasing a membership, or submitting a registration form, you agree to be bound by these terms.
        </p>
      </section>

      <section>
        <h2>2. Bookings, Payments & Pricing</h2>
        <ul>
          <li>All prices are quoted in <strong>Pound Sterling (GBP, £)</strong>.</li>
          <li>Online transactions are processed securely via <strong>Stripe</strong>.</li>
          <li><strong>Drop-in passes:</strong> Valid only for the designated scheduled session.</li>
          <li><strong>Monthly memberships:</strong> Billed on a recurring 30-day basis and can be cancelled at any time before the next billing cycle.</li>
        </ul>
      </section>

      <section>
        <h2>3. Cancellation & Refund Policy (UK Regulations)</h2>
        <p>
          Under the Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013:
        </p>
        <div className="policy-note">
          <p className="font-semibold">Class Cancellation Policy:</p>
          <p>
            Cancellations made with at least <strong>24 hours notice</strong> prior to class start time are eligible for a full credit or re-booking. Cancellations made with less than 24 hours notice or non-attendance are non-refundable.
          </p>
        </div>
      </section>

      <section>
        <h2>4. Health, Safety & Physical Disclaimer</h2>
        <div className="policy-note">
          <p className="font-semibold">Physical Activity Readiness (PAR-Q):</p>
          <p>
            Yoga involves physical exertion. You should consult a physician prior to commencing any physical fitness regime. If at any time during class you feel pain, discomfort, or dizziness, please stop immediately and notify the instructor.
          </p>
          <p>
            You agree that you participate in classes at your own risk and accept full responsibility for your physical wellbeing during sessions.
          </p>
        </div>
      </section>

      <section>
        <h2>5. Governing Law & Jurisdiction</h2>
        <p>
          These Terms and any dispute or claim arising out of or in connection with them shall be governed by and construed in accordance with the laws of <strong>England and Wales</strong>. The courts of England and Wales shall have exclusive jurisdiction.
        </p>
      </section>
    </PolicyPage>
  )
}
