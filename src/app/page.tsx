import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 to-white">
      <header className="max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">CC</span>
          </div>
          <span className="font-semibold text-lg">ColdCraft</span>
        </div>
        <Link href="/login" className="btn-primary">
          Sign in
        </Link>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Research-first cold emails,{" "}
          <span className="text-brand-600">not spam</span>
        </h1>
        <p className="mt-6 text-lg text-gray-600 leading-relaxed">
          ColdCraft helps solo founders and salespeople write honest,
          personalized cold emails backed by real research — with quality scores
          and compliance guardrails built in.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/login" className="btn-primary px-8 py-3 text-base">
            Get started
          </Link>
        </div>

        <div className="mt-20 grid sm:grid-cols-3 gap-6 text-left">
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900">Research cards</h3>
            <p className="mt-2 text-sm text-gray-600">
              Source-backed claims with confidence scores. No LinkedIn scraping.
            </p>
          </div>
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900">3 email variants</h3>
            <p className="mt-2 text-sm text-gray-600">
              Pain-based, trigger-based, and soft networking angles — each
              meaningfully different.
            </p>
          </div>
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900">Quality scoring</h3>
            <p className="mt-2 text-sm text-gray-600">
              Relevance, personalization, compliance — scored on a 100-point
              rubric with risk flags.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
