export const metadata = {
  title: "Privacy · City Wallet",
  description:
    "How City Wallet protects you under GDPR — data minimization, on-device GPS, context_hash architecture and aggregate-only merchant analytics.",
}

const SECTIONS = [
  {
    title: "1. Data minimization (Article 5)",
    body: `We process only the absolute minimum of signals needed to generate a relevant offer. The raw GPS coordinates of your device never leave it. Instead, we transform location into a coarse "city zone" and a list of abstract context tags such as COLD, OVERCAST, LUNCH_HOUR, CAFE_QUIET. Anything that is not strictly required for the offer is dropped at the source.`,
  },
  {
    title: "2. On-device processing (Article 25)",
    body: `Privacy by design is not a slogan — it is the architecture. The browser computes location, time, and behavior locally. Only the resulting context_hash and an anonymous, rotating user_id are sent upstream. We cannot identify you, and we deliberately do not store any data that could.`,
  },
  {
    title: "3. The context_hash",
    body: `The single payload that crosses the network is shaped like this:`,
    code: `{
  "context_tags": ["COLD", "OVERCAST", "LUNCH_HOUR", "CAFE_QUIET"],
  "user_id":     "ANON_9X2K",
  "city_zone":   "STG_OLDTOWN"
}`,
  },
  {
    title: "4. Aggregate-only merchant analytics",
    body: `Merchants see counts, acceptance rates, and time-of-day distributions. They never see individuals. Their dashboards are powered by aggregates that satisfy k-anonymity in the demo by design.`,
  },
  {
    title: "5. Right to explanation",
    body: `Every offer ships with a "reasoning" line that tells you why it appeared. This is part of our commitment to algorithmic transparency, because trust is the only durable moat in personalized marketing.`,
  },
  {
    title: "6. Consent, withdrawal, deletion",
    body: `You opt in via the consent sheet on first use. You can withdraw at any time by clearing your browser storage — there is no server-side profile to delete because we never built one.`,
  },
]

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
        GDPR · Privacy
      </p>
      <h1 className="mt-1 text-4xl font-black tracking-tight text-slate-900 md:text-5xl">
        Privacy is the product.
      </h1>
      <p className="mt-3 text-base leading-relaxed text-slate-600">
        City Wallet was designed for the European market under GDPR Article 25
        — privacy and data protection by design and by default. Below is a
        plain-language explanation of what we do, what we don&apos;t do, and
        why.
      </p>

      <div className="mt-8 grid gap-6">
        {SECTIONS.map((s) => (
          <section
            key={s.title}
            className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 md:p-8"
          >
            <h2 className="text-lg font-black text-slate-900">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {s.body}
            </p>
            {s.code && (
              <pre className="mt-3 overflow-x-auto rounded-2xl bg-slate-900 p-4 font-mono text-[11px] leading-relaxed text-emerald-300">
                {s.code}
              </pre>
            )}
          </section>
        ))}
      </div>

      <footer className="mt-10 rounded-3xl bg-slate-900 p-6 text-sm text-white shadow-xl md:p-8">
        <p className="font-black">Questions? Get in touch.</p>
        <p className="mt-1 text-white/80">
          City Wallet · Hacknation 2026 · DSV-Gruppe + MIT Club Challenge 01
        </p>
      </footer>
    </div>
  )
}
