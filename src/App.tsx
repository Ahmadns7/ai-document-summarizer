import { useMemo, useRef, useState } from 'react'

const stopWords = new Set(
  'the a an and or but if then else of at by for with about into through after over between out against during without before under around among is are was were be been being have has had do does did will would shall should can could may might must i you he she it we they this that these those am an as to in on from not no yes so than too very just'.split(' '),
)

const samples: { title: string; text: string }[] = [
  {
    title: 'Business proposal',
    text: `MercuReal Tech Solutions proposes to build a complete online ordering system for Kano Fresh Mart. The system will allow customers to browse products, place orders through WhatsApp, and pay by bank transfer or card. Delivery tracking will notify customers at every stage, from confirmation to arrival.

The project will run in three phases. Phase one covers the product catalog and WhatsApp ordering, and will be delivered within three weeks. Phase two adds online payments and delivery tracking over the following two weeks. Phase three focuses on staff training, analytics, and a loyalty program for repeat customers.

The total budget for the project is 2.4 million naira, payable in three instalments tied to each phase. The client must provide product photos and price lists before phase one begins. Both parties will review progress every Friday, and the final launch is scheduled for the first week of next month.

We expect the system to reduce order-taking time by 60 percent and increase repeat orders through the loyalty program. The store should prepare two staff members for training during phase three. Support will be provided for three months after launch at no extra cost.`,
  },
  {
    title: 'Meeting notes',
    text: `The team met on Monday to review the launch plan for the new mobile app. Amina reported that the Android build is complete and testing will finish by Thursday. Chidi raised concerns about the payment flow, noting that two out of ten test users abandoned checkout at the card step.

The group agreed to simplify checkout by adding bank transfer as the default option. Fatima will redesign the payment screen and share mockups by Wednesday. Marketing confirmed that the launch announcement is ready, but the team decided to delay the public launch by one week to allow for the checkout fix.

Budget for advertising was approved at 500,000 naira for the first month. Everyone must submit their launch-day tasks to the shared document by Friday. The next meeting is scheduled for Monday at 10am, and the team will decide then whether the app is ready for release.`,
  },
  {
    title: 'Research abstract',
    text: `Small businesses in northern Nigeria increasingly rely on WhatsApp for customer communication, yet most order-taking remains manual. This study surveyed 214 retail businesses in Kano to measure how response time affects sales. Businesses that replied to customer messages within five minutes converted 38 percent more enquiries into completed orders than those replying after an hour.

The research also found that automated catalogs reduced repetitive price questions by half, freeing staff for fulfilment and delivery. However, customers strongly preferred a human option for complaints and large orders, suggesting that hybrid systems work best. Cost was the main barrier to adoption, with 61 percent of respondents citing subscription fees as their primary concern.

The authors recommend low-cost, offline-capable tools designed for intermittent connectivity. Future work should examine payment integration and delivery logistics, which respondents identified as the next major bottlenecks. The findings have direct implications for developers building commerce tools for emerging markets.`,
  },
]

type Result = {
  summary: string[]
  keyPoints: string[]
  actions: string[]
  keywords: string[]
  stats: { words: number; sentences: number; readingMinutes: number; summaryWords: number; compression: number }
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .match(/[^.!?]+[.!?]+/g)
    ?.map((s) => s.trim())
    .filter((s) => s.split(' ').length >= 4) ?? []
}

function summarize(text: string, sentenceCount: number): Result {
  const sentences = splitSentences(text)
  const words = text.toLowerCase().match(/[a-z']+/g) ?? []

  const frequency = new Map<string, number>()
  for (const word of words) {
    if (word.length > 2 && !stopWords.has(word)) {
      frequency.set(word, (frequency.get(word) ?? 0) + 1)
    }
  }

  const scored = sentences.map((sentence, index) => {
    const sentenceWords = sentence.toLowerCase().match(/[a-z']+/g) ?? []
    const score = sentenceWords.reduce((sum, word) => sum + (frequency.get(word) ?? 0), 0) / Math.max(sentenceWords.length, 1)
    const positionBonus = index === 0 ? 1.5 : index < 3 ? 0.5 : 0
    return { sentence, index, score: score + positionBonus }
  })

  const top = [...scored].sort((a, b) => b.score - a.score)
  const summary = top
    .slice(0, Math.min(sentenceCount, sentences.length))
    .sort((a, b) => a.index - b.index)
    .map((s) => s.sentence)
  const keyPoints = top.slice(0, Math.min(5, sentences.length)).map((s) => s.sentence)

  const actionPattern = /\b(will|must|should|need to|needs to|deadline|by (monday|tuesday|wednesday|thursday|friday|saturday|sunday)|scheduled|prepare|submit|review|decide)\b/i
  const actions = sentences.filter((s) => actionPattern.test(s)).slice(0, 6)

  const keywords = [...frequency.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word]) => word)

  const summaryWords = summary.join(' ').split(/\s+/).filter(Boolean).length
  return {
    summary,
    keyPoints,
    actions,
    keywords,
    stats: {
      words: words.length,
      sentences: sentences.length,
      readingMinutes: Math.max(1, Math.round(words.length / 200)),
      summaryWords,
      compression: words.length > 0 ? Math.round((1 - summaryWords / words.length) * 100) : 0,
    },
  }
}

export default function App() {
  const [text, setText] = useState(samples[0].text)
  const [length, setLength] = useState(3)
  const [result, setResult] = useState<Result | null>(null)
  const [copied, setCopied] = useState(false)
  const [fileName, setFileName] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const wordCount = useMemo(() => text.split(/\s+/).filter(Boolean).length, [text])

  function run() {
    if (wordCount < 30) return
    setResult(summarize(text, length))
    setCopied(false)
  }

  function loadFile(file: File) {
    setFileName(file.name)
    file.text().then((content) => {
      setText(content)
      setResult(null)
    })
  }

  function copySummary() {
    if (!result) return
    const output = [
      'SUMMARY',
      result.summary.join(' '),
      '',
      'KEY POINTS',
      ...result.keyPoints.map((point) => `- ${point}`),
      ...(result.actions.length > 0 ? ['', 'ACTION ITEMS', ...result.actions.map((a) => `- ${a}`)] : []),
    ].join('\n')
    navigator.clipboard.writeText(output).then(() => setCopied(true))
  }

  return (
    <div className="min-h-screen bg-violet-50/70 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
      <header className="border-b border-violet-100 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <p className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-lg shadow-violet-500/25">✦</span>
            Briefly
          </p>
          <p className="hidden text-sm font-medium text-slate-500 sm:block">Runs entirely in your browser — your documents never leave this device.</p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <h1 className="max-w-2xl text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Long document in. Clear brief out.
        </h1>
        <p className="mt-3 max-w-2xl leading-relaxed">
          Paste a proposal, meeting notes, or a report. Briefly extracts the summary, the key points, the action items, and the keywords — in seconds, privately, on your device.
        </p>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
          {/* Input */}
          <section className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-extrabold text-slate-900 dark:text-white">Your document</h2>
              <div className="flex flex-wrap gap-2">
                {samples.map((sample) => (
                  <button
                    key={sample.title}
                    onClick={() => { setText(sample.text); setFileName(''); setResult(null) }}
                    className="rounded-full bg-violet-100 px-3.5 py-1.5 text-xs font-bold text-violet-700 transition hover:bg-violet-200 dark:bg-violet-950 dark:text-violet-300"
                  >
                    {sample.title}
                  </button>
                ))}
                <button
                  onClick={() => fileRef.current?.click()}
                  className="rounded-full border border-violet-300 px-3.5 py-1.5 text-xs font-bold text-violet-700 transition hover:bg-violet-50 dark:border-violet-800 dark:text-violet-300"
                >
                  Upload .txt / .md
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".txt,.md,text/plain,text/markdown"
                  className="hidden"
                  aria-label="Upload a text document"
                  onChange={(e) => { const file = e.target.files?.[0]; if (file) loadFile(file) }}
                />
              </div>
            </div>

            <label className="sr-only" htmlFor="document">Document text</label>
            <textarea
              id="document"
              value={text}
              onChange={(e) => { setText(e.target.value); setResult(null) }}
              rows={14}
              placeholder="Paste your document here…"
              className="mt-4 w-full resize-y rounded-2xl border border-slate-300 bg-white p-4 text-sm leading-relaxed outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-violet-900"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
              <p className="text-slate-500 dark:text-slate-400">
                {wordCount.toLocaleString()} words{fileName ? ` · ${fileName}` : ''}
                {wordCount < 30 && <span className="text-amber-600 dark:text-amber-400"> · add at least 30 words</span>}
              </p>
              <label className="flex items-center gap-2 font-medium">
                Summary length
                <select
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value={2}>Short (2 sentences)</option>
                  <option value={3}>Medium (3 sentences)</option>
                  <option value={5}>Detailed (5 sentences)</option>
                </select>
              </label>
            </div>
            <button
              onClick={run}
              disabled={wordCount < 30}
              className="mt-5 w-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ✦ Summarize document
            </button>
          </section>

          {/* Output */}
          <section aria-live="polite">
            {!result ? (
              <div className="grid h-full min-h-72 place-items-center rounded-3xl border border-dashed border-violet-200 bg-white/60 p-10 text-center dark:border-slate-700 dark:bg-slate-900/60">
                <div>
                  <p className="text-5xl" aria-hidden="true">📄</p>
                  <h2 className="mt-4 font-extrabold text-slate-900 dark:text-white">Your brief will appear here</h2>
                  <p className="mx-auto mt-2 max-w-sm text-sm">Try one of the sample documents, or paste your own, then hit Summarize.</p>
                </div>
              </div>
            ) : (
              <div className="animate-fade-up space-y-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    [`${result.stats.words.toLocaleString()}`, 'words in'],
                    [`${result.stats.summaryWords}`, 'words out'],
                    [`${result.stats.compression}%`, 'shorter'],
                    [`${result.stats.readingMinutes} min`, 'original read'],
                  ].map(([value, label]) => (
                    <div key={label} className="rounded-3xl border border-violet-100 bg-white p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
                      <p className="text-xl font-extrabold text-slate-900 dark:text-white">{value}</p>
                      <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
                    </div>
                  ))}
                </div>

                <article className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="font-extrabold text-slate-900 dark:text-white">Summary</h2>
                  <p className="mt-3 leading-relaxed">{result.summary.join(' ')}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {result.keywords.map((keyword) => (
                      <span key={keyword} className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700 dark:bg-violet-950 dark:text-violet-300">#{keyword}</span>
                    ))}
                  </div>
                </article>

                <article className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="font-extrabold text-slate-900 dark:text-white">Key points</h2>
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed">
                    {result.keyPoints.map((point) => (
                      <li key={point} className="flex gap-2.5">
                        <span className="mt-0.5 text-violet-500" aria-hidden="true">✦</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>

                {result.actions.length > 0 && (
                  <article className="rounded-3xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-900 dark:bg-amber-950/40">
                    <h2 className="font-extrabold text-slate-900 dark:text-white">⚑ Possible action items</h2>
                    <ul className="mt-3 space-y-2.5 text-sm leading-relaxed">
                      {result.actions.map((action) => (
                        <li key={action} className="flex gap-2.5">
                          <span aria-hidden="true">☐</span>
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                )}

                <button
                  onClick={copySummary}
                  className="w-full rounded-full bg-slate-900 py-3.5 text-sm font-bold text-white transition hover:bg-violet-700 dark:bg-white dark:text-slate-900 dark:hover:bg-violet-200"
                >
                  {copied ? '✓ Copied to clipboard' : 'Copy brief as text'}
                </button>
              </div>
            )}
          </section>
        </div>

        <section className="mt-12 grid gap-4 sm:grid-cols-3">
          {[
            ['Private by design', 'The analysis runs in your browser. No uploads, no servers, no tracking — safe for contracts and internal notes.'],
            ['Extractive, not invented', 'Every summary sentence comes from your document, scored by keyword importance. Nothing is made up.'],
            ['Ready for an LLM', 'The pipeline is built so a language model can slot in for abstractive summaries, with this engine as the fast, free fallback.'],
          ].map(([title, text]) => (
            <article key={title} className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-extrabold text-slate-900 dark:text-white">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed">{text}</p>
            </article>
          ))}
        </section>

        <footer className="mt-12 text-center text-xs text-slate-500 dark:text-slate-400">
          Briefly · A demo by MercuReal Tech Solutions · sadiqahmadnasir7@gmail.com
        </footer>
      </main>
    </div>
  )
}
