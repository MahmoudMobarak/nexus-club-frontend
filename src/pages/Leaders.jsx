import { useEffect, useState } from 'react'
import { ArrowRight, GraduationCap, ShieldCheck, UserPlus, Users } from 'lucide-react'
import { listContent } from '../lib/api'
import { infrastructure } from '../data/content'
import { CLUB_EMAIL } from '../lib/constants'
import { initials } from '../lib/utils'
import { Badge, ButtonLink, Card, PageHero, SectionTitle, Spinner } from '../components/ui'

export default function Leaders() {
  const [leaders, setLeaders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    listContent('leaders')
      .then((rows) => {
        if (!alive) return
        setLeaders(rows.sort((a, b) => (a.order || 99) - (b.order || 99)))
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  const staff = leaders.filter((leader) => leader.group === 'staff')
  const presidents = leaders.filter((leader) => leader.group === 'presidents')
  const executive = leaders.filter((leader) => ['executive', 'heads'].includes(leader.group))

  return (
    <>
      <PageHero
        eyebrow="Leadership structure"
        title="Student-led, teacher-supported"
        subtitle="Nexus is run by students, with teacher coordinators and school leadership oversight. Names and photographs appear only when a media consent is on record."
      >
        <div className="flex flex-wrap gap-2">
          <Badge tone="cyanDark">2 Co-Founders & Presidents</Badge>
          <Badge tone="slateDark">3 teacher coordinator roles</Badge>
          <Badge tone="goldDark">8 leadership positions</Badge>
        </div>
      </PageHero>

      <div className="page-shell py-12">
        {loading ? (
          <div className="py-16 text-center">
            <Spinner />
          </div>
        ) : (
          <>
            {presidents.length > 0 && (
              <section>
                <SectionTitle eyebrow="Executive" title="Co-Founders & Presidents" />
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {presidents.map((leader) => (
                    <LeaderCard key={leader.id} leader={leader} featured />
                  ))}
                </div>
              </section>
            )}

            {staff.length > 0 && (
              <section className="mt-12">
                <SectionTitle
                  eyebrow="School oversight"
                  title="Teacher coordinators"
                  subtitle="Every session runs under teacher supervision, in line with school safeguarding policy."
                />
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {staff.map((leader) => (
                    <Card key={leader.id} className="flex gap-4 p-5">
                      <Avatar name={leader.name} approved={leader.schoolApprovedMedia} staff />
                      <div>
                        <h3 className="text-base text-navy-900">
                          {leader.schoolApprovedMedia === false ? 'Teacher coordinator' : leader.name}
                        </h3>
                        <p className="text-sm font-medium text-accent-700">{leader.title}</p>
                        <p className="mt-2 text-[13px] leading-6 text-slate-600">
                          {leader.responsibilities}
                        </p>
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-12">
              <SectionTitle
                eyebrow="Student leadership"
                title="Heads, coordinators and specialists"
                subtitle="Roles are filled through the application process. Open roles are marked so you know where the club needs help."
              />
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {executive.length === 0 && (
                  <p className="text-sm text-slate-500">
                    Leadership appointments are being confirmed. Check back soon.
                  </p>
                )}
                {executive.map((leader) => (
                  <LeaderCard key={leader.id} leader={leader} />
                ))}
              </div>
            </section>

            <section className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <Card className="p-6">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Users className="h-4 w-4 text-accent-600" aria-hidden="true" /> How the team is
                  organised
                </p>
                <ol className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
                  <li>
                    <strong className="text-navy-900">School oversight:</strong>{' '}
                    {infrastructure.oversight[0]?.name || 'Head Teacher'} approves activities and
                    provides overall oversight.
                  </li>
                  <li>
                    <strong className="text-navy-900">Teacher coordinators:</strong> supervise
                    sessions, safeguarding and external partners.
                  </li>
                  <li>
                    <strong className="text-navy-900">Presidents:</strong> run club strategy,
                    programmes and the leadership team.
                  </li>
                  <li>
                    <strong className="text-navy-900">Heads and coordinators:</strong> own one area
                    each — media, partnerships, tech, events or operations.
                  </li>
                  <li>
                    <strong className="text-navy-900">Members:</strong> take part, contribute ideas
                    and support club initiatives.
                  </li>
                </ol>
              </Card>
              <Card className="bg-navy-900 p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500/15">
                  <UserPlus className="h-5 w-5 text-accent-400" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg text-white">Leadership applications are open</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Apply for a head, coordinator or specialist role. Selection looks at suitability,
                  commitment and the needs of each position.
                </p>
                <ButtonLink to="/apply" className="mt-5">
                  Apply for a role <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-slate-400">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Safeguarding questions: {CLUB_EMAIL}
                </p>
              </Card>
            </section>
          </>
        )}
      </div>
    </>
  )
}

function Avatar({ name, approved, staff }) {
  const show = approved !== false
  return (
    <span
      className={
        show
          ? 'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 font-display text-sm font-bold text-accent-300'
          : 'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-100 font-display text-sm font-bold text-slate-400'
      }
      aria-hidden="true"
    >
      {show ? initials(name) : staff ? <GraduationCap className="h-5 w-5" /> : '—'}
    </span>
  )
}

function LeaderCard({ leader, featured = false }) {
  const vacant = leader.vacant || leader.name === 'To be appointed'
  const mediaOk = leader.schoolApprovedMedia !== false
  const name = vacant ? 'Position open' : mediaOk ? leader.name : 'Name withheld'

  return (
    <Card
      className={
        featured
          ? 'border-navy-700/20 bg-navy-900 p-6 text-white'
          : 'p-5 transition hover:-translate-y-0.5 hover:border-accent-300'
      }
    >
      <div className="flex items-start gap-4">
        <span
          className={
            featured
              ? 'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-500 font-display text-sm font-bold text-navy-950'
              : mediaOk
                ? 'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 font-display text-sm font-bold text-accent-300'
                : 'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-100 font-display text-sm font-bold text-slate-400'
          }
          aria-hidden="true"
        >
          {vacant ? <UserPlus className="h-5 w-5" /> : mediaOk ? initials(leader.name) : '–'}
        </span>
        <div className="min-w-0">
          <h3 className={featured ? 'text-base text-white' : 'text-base text-navy-900'}>{name}</h3>
          <p
            className={
              featured
                ? 'text-sm font-medium text-accent-300'
                : 'text-sm font-medium text-accent-700'
            }
          >
            {leader.title}
          </p>
          {leader.grade && (
            <p className={featured ? 'mt-0.5 text-[11px] text-slate-400' : 'mt-0.5 text-[11px] text-slate-500'}>
              Grade {leader.grade}
            </p>
          )}
        </div>
      </div>

      {leader.responsibilities && (
        <p className={featured ? 'mt-4 text-sm leading-6 text-slate-300' : 'mt-3 text-[13px] leading-6 text-slate-600'}>
          {leader.responsibilities}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {vacant ? (
          <Badge tone={featured ? 'goldDark' : 'gold'}>Applications open</Badge>
        ) : mediaOk ? (
          <Badge tone={featured ? 'cyanDark' : 'cyan'}>Confirmed</Badge>
        ) : (
          <Badge tone="slate">Media consent pending</Badge>
        )}
        {leader.scope && (
          <span className={featured ? 'text-[11px] text-slate-400' : 'text-[11px] text-slate-500'}>
            {leader.scope}
          </span>
        )}
      </div>

      {vacant && (
        <ButtonLink
          to="/apply"
          variant={featured ? 'primary' : 'outline'}
          size="sm"
          className="mt-4"
        >
          Apply for this role
        </ButtonLink>
      )}
    </Card>
  )
}
