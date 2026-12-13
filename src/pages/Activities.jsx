import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, CheckCircle2, Filter, Layers, Sparkles } from 'lucide-react'
import { listContent } from '../lib/api'
import { PILLARS } from '../lib/constants'
import { formatDate, sortByDateDesc } from '../lib/utils'
import { Badge, Card, EmptyState, PageHero, Spinner } from '../components/ui'

const pillarLabels = {
  skills: 'Innovation & Skills',
  competitions: 'Competitions',
  school: 'School Projects',
  milestone: 'Club Milestone',
}

export default function Activities() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    let alive = true
    listContent('activities')
      .then((rows) => alive && setItems(sortByDateDesc(rows)))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  const filtered = useMemo(
    () => (filter === 'all' ? items : items.filter((item) => item.pillar === filter)),
    [items, filter],
  )

  const counts = useMemo(() => {
    return PILLARS.reduce((acc, pillar) => {
      acc[pillar.value] = items.filter((item) => item.pillar === pillar.value).length
      return acc
    }, {})
  }, [items])

  return (
    <>
      <PageHero
        eyebrow="Archive"
        title="Things we have done"
        subtitle="Every session, showcase, proposal and milestone, newest first. Each entry shows the pillar, the outcomes and the highlights."
      >
        <div className="flex flex-wrap gap-2">
          <Badge tone="cyanDark">{items.length} records</Badge>
          <Badge tone="slateDark">Updated after every session</Badge>
        </div>
      </PageHero>

      <div className="page-shell py-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" /> Filter
          </span>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={
              filter === 'all'
                ? 'rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white'
                : 'rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-accent-300'
            }
          >
            All ({items.length})
          </button>
          {PILLARS.map((pillar) => (
            <button
              key={pillar.value}
              type="button"
              onClick={() => setFilter(pillar.value)}
              className={
                filter === pillar.value
                  ? 'rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white'
                  : 'rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-accent-300'
              }
            >
              {pillar.label} ({counts[pillar.value] || 0})
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <Spinner />
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-8">
            <EmptyState icon={Layers} title="No activities in this category yet">
              Session records appear here after each club activity is logged.
            </EmptyState>
          </div>
        ) : (
          <ol className="mt-8 space-y-4">
            {filtered.map((item) => (
              <li key={item.id}>
                <Card className="relative overflow-hidden p-0">
                  <div className="grid gap-0 md:grid-cols-[140px_1fr]">
                    <div className="flex flex-col justify-between gap-3 border-b border-slate-100 bg-slate-50 p-5 md:border-b-0 md:border-r">
                      <div>
                        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-accent-700">
                          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatDate(item.date)}
                        </p>
                        <p className="mt-2 text-xs font-medium text-slate-500">
                          {pillarLabels[item.pillar] || 'Club activity'}
                        </p>
                      </div>
                      <Badge tone="slate">{pillarLabels[item.pillar] || 'Activity'}</Badge>
                    </div>
                    <div className="p-5 sm:p-6">
                      <h2 className="text-lg leading-6 text-navy-900">{item.title}</h2>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{item.summary}</p>

                      {Array.isArray(item.outcomes) && item.outcomes.length > 0 && (
                        <div className="mt-4">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Key outcomes
                          </p>
                          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                            {item.outcomes.map((outcome) => (
                              <li key={outcome} className="flex gap-2 text-[13px] leading-6 text-slate-600">
                                <CheckCircle2
                                  className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-600"
                                  aria-hidden="true"
                                />
                                {outcome}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {item.highlights && (
                        <p className="mt-4 flex items-start gap-2 rounded-lg border border-gold/30 bg-gold/5 px-3 py-2 text-[13px] font-medium text-navy-800">
                          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                          {item.highlights}
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  )
}
