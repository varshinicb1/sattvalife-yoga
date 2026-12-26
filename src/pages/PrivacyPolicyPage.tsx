import PolicyPage from '@/components/PolicyPage'

export default function PrivacyPolicyPage() {
  return (
<<<<<<< HEAD
    <PolicyPage path="/privacy" title="Privacy Policy" updated="Last updated: August 2026 · Sattvalife Yoga, Leicester, United Kingdom">
      <section>
        <h2>1. Introduction & Data Controller</h2>
        <p>
          Sattvalife Yoga ("we", "our", or "us") is committed to protecting and respecting your privacy in compliance with the <strong>UK General Data Protection Regulation (UK GDPR)</strong> and the <strong>Data Protection Act 2018</strong>.
        </p>
        <p>
          For the purposes of applicable UK data protection law, the Data Controller is <strong>Sattvalife Yoga</strong>, operating in Leicester, England, United Kingdom.
        </p>
      </section>
=======
    <div className="relative pb-24 pt-[calc(84px+env(safe-area-inset-top)+3.5rem)]">
      <div className="mx-auto max-w-4xl px-5">
        <Reveal>
          <p className="eyebrow mb-4">Privacy</p>
          <h1 className="mb-4 text-5xl sm:text-6xl">Privacy Policy</h1>
          <p className="text-ink-600/75 mb-10 text-sm">Last updated: December 2026 · Sattvalife Yoga, Leicester, United Kingdom</p>
        </Reveal>
>>>>>>> parent of 8a62f2b (Hold the new registration form and privacy wording until the service stores them)

      <section>
        <h2>2. Information We Collect</h2>
        <p>We may collect and process the following categories of personal data:</p>
        <ul>
          <li><strong>Identity & Contact Information:</strong> Name, email address, telephone number, and emergency contact details.</li>
          <li><strong>Health & Fitness Declarations (Special Category Data):</strong> Relevant medical history, past injuries, surgeries, or pregnancy status provided voluntarily via our registration form to ensure safe practice. (Processed strictly under Explicit Consent, Article 9(2)(a) UK GDPR).</li>
          <li><strong>Transaction Data:</strong> Details of payments for classes, workshops, and memberships. Payment card details are tokenised and processed securely by <strong>Stripe Payments UK</strong>; we do not store full card numbers on our servers.</li>
          <li><strong>Technical & Usage Data:</strong> IP address, browser type, device information, and interaction logs via privacy-friendly analytics.</li>
        </ul>
      </section>

<<<<<<< HEAD
      <section>
        <h2>3. Lawful Bases for Processing</h2>
        <p>Under the UK GDPR, we rely on the following lawful bases:</p>
        <ul>
          <li><strong>Performance of a Contract:</strong> To register you for classes, fulfill course bookings, and manage your membership.</li>
          <li><strong>Explicit Consent:</strong> For health assessment questionnaires (PAR-Q) and marketing newsletters. You may withdraw consent at any time.</li>
          <li><strong>Legal Obligation:</strong> For maintaining accounting, tax, and insurance records required under UK law.</li>
          <li><strong>Legitimate Interests:</strong> To improve our studio services, manage customer relationships, and ensure site security.</li>
        </ul>
      </section>
=======
            <section className="space-y-3">
              <h2 className="font-serif text-2xl text-ink-900 flex items-center gap-2">
                <Eye className="h-5 w-5 text-amber-700" />
                2. Information We Collect
              </h2>
              <p>We may collect and process the following categories of personal data:</p>
              <ul className="list-disc list-inside space-y-1.5 pl-2 text-ink-700/80">
                <li><strong>Identity & Contact Information:</strong> Name, date of birth, email address, telephone number, and emergency contact details. For anyone under 18, or registered by someone else, also the name and relationship of the person completing the form.</li>
                <li><strong>Consent Records:</strong> Your answers to the waiver, health and photo questions on the registration form, with the wording shown and the time you answered.</li>
                <li><strong>Health & Fitness Declarations (Special Category Data):</strong> Relevant medical history, past injuries, surgeries, or pregnancy status provided voluntarily via our registration form to ensure safe practice. (Processed strictly under Explicit Consent, Article 9(2)(a) UK GDPR).</li>
                <li><strong>Transaction Data:</strong> Details of payments for classes, workshops, and memberships. Payment card details are tokenised and processed securely by <strong>Stripe Payments UK</strong>; we do not store full card numbers on our servers.</li>
                <li><strong>Technical & Usage Data:</strong> IP address, browser type, device information, and interaction logs via privacy-friendly analytics.</li>
              </ul>
            </section>
>>>>>>> parent of 8a62f2b (Hold the new registration form and privacy wording until the service stores them)

      <section>
        <h2>4. Your Statutory Rights</h2>
        <p>Under UK data protection law, you have enforceable rights, including:</p>
        <ul>
          <li><strong>The right of access:</strong> Request a copy of the personal data we hold about you (Subject Access Request).</li>
          <li><strong>The right to rectification:</strong> Request correction of inaccurate or incomplete information.</li>
          <li><strong>The right to erasure:</strong> Request deletion of your personal data ("right to be forgotten").</li>
          <li><strong>The right to restrict processing:</strong> Limit how we use your data in specific scenarios.</li>
          <li><strong>The right to data portability:</strong> Obtain and reuse your data for your own purposes.</li>
          <li><strong>The right to object:</strong> Object to processing based on legitimate interests or direct marketing.</li>
        </ul>
        <p>
          To exercise any of these rights, please contact us at <a href="mailto:info@sattvalife.yoga" className="link-underline font-semibold">info@sattvalife.yoga</a>. We respond to all valid requests within 30 days free of charge.
        </p>
      </section>

      <section>
        <h2>5. Supervisory Authority (ICO)</h2>
        <p>
          If you have concerns about our information handling practices, you have the right to lodge a complaint with the UK supervisory authority:
        </p>
        <div className="policy-note">
          <p className="font-semibold">Information Commissioner's Office (ICO)</p>
          <p>Wycliffe House, Water Lane, Wilmslow, Cheshire, SK9 5AF</p>
          <p>Helpline: 0303 123 1113 · Website: <a href="https://ico.org.uk" target="_blank" rel="noreferrer" className="link-underline inline-block py-1">ico.org.uk</a></p>
        </div>
      </section>
    </PolicyPage>
  )
}
