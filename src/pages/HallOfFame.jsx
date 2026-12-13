import { useEffect, useMemo, useState } from 'react'
import { Award, Medal, Sparkles, Star, Trophy } from 'lucide-react'
import { listContent } from '../lib/api'
import { AWARD_CATEGORIES } from '../lib/constants'
import { Badge, Card, EmptyState, PageHero, Spinner } from '../components/ui'

export default function HallOfFame() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    let alive = true
    listContent('hallOfFame')
      .then((rows) => {
        if (!alive) return
        setEntries(rows.sort((a, b) => String(b.year).localeCompare(String(a.year))))
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  const categories = useMemo(() => {
    const used = new Set(entries.map((entry) => entry.award))
    return AWARD_CATEGORIES.filter((category) => used.has(category))
  }, [entries])

  const filtered = filter === 'all' ? entries : entries.filter((entry) => entry.award === filter)

  return (
    <>
      <section className="relative overflow-hidden bg-navy-900 hero-glow">
        <div className="absolute inset-0 hero-grid" aria-hidden="true" />
        <div className="page-shell relative py-16">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10">
              <Trophy className="h-6 w-6 text-gold-300" aria-hidden="true" />
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-300">
              Hall of Fame
            </span>
          </div>
          <h1 className="mt-5 max-w-3xl text-3xl leading-tight text-white sm:text-[42px]">
            Recognition for ideas that became real work
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-7 text-slate-300">
            Awards from the SSD showcase, competition placements and notable contributions. Student
            names appear only with recorded media consent.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Badge tone="goldDark">
              <Medal className="h-3 w-3" aria-hidden="true" /> SSD showcase awards
            </Badge>
            <Badge tone="cyanDark">Competition placements</Badge>
            <Badge tone="slateDark">Contributions</Badge>
          </div>
        </div>
      </section>

      <div className="page-shell py-12">
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={
                filter === 'all'
                  ? 'rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white'
                  : 'rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-gold/60'
              }
            >
              All awards
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setFilter(category)}
                className={
                  filter === category
                    ? 'rounded-lg bg-gold px-3 py-1.5 text-xs font-semibold text-navy-950'
                    : 'rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-gold/60'
                }
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center">
            <Spinner />
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-8">
            <EmptyState icon={Award} title="No entries yet">
              The first awards are presented after the SSD pilot showcase.
            </EmptyState>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {filtered.map((entry) => (
              <Card
                key={entry.id}
                className="relative overflow-hidden border-gold/30 p-6 hover:border-gold/60"
              >
                <span className="absolute right-5 top-5 text-gold/20" aria-hidden="true">
                  <Trophy className="h-12 w-12" />
                </span>
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold/10">
                    <Star className="h-4 w-4 text-gold-600" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gold-600">
                      {entry.award}
                    </p>
                    <p className="text-[11px] text-slate-500">{entry.year}</p>
                  </div>
                </div>

                <h2 className="relative mt-4 max-w-[85%] text-lg leading-6 text-navy-900">
                  {entry.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{entry.description}</p>

                <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-[13px]">
                  <div className="flex gap-2">
                    <dt className="w-24 shrink-0 font-semibold text-slate-500">Project</dt>
                    <dd className="text-slate-700">{entry.project || '—'}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="w-24 shrink-0 font-semibold text-slate-500">Recipient</dt>
                    <dd className="text-slate-700">
                      {entry.schoolApprovedMedia === false
                        ? 'Withheld — media consent pending'
                        : entry.recipients || 'To be announced'}
                    </dd>
                  </div>
                </dl>

                {entry.schoolApprovedMedia === false && (
                  <p className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
                    The student’s name will show here once a signed media consent is recorded with
                    the school.
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}

        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base text-navy-900">Award categories</h2>
          <p className="mt-1 text-sm text-slate-600">
            The SSD pilot and WIL use the same recognition model, so every student can see how
            effort is recognised.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {AWARD_CATEGORIES.map((category) => (
              <Badge key={category} tone="slate">
                <Medal className="h-3 w-3 text-gold-600" aria-hidden="true" />
                {category}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
