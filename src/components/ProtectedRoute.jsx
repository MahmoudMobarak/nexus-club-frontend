import { Link } from 'react-router-dom'
import { Lock, ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Spinner } from './ui'
import { ALLOWED_DOMAINS } from '../lib/constants'

/**
 * Route guard. The same rules exist in firestore.rules, so a user cannot reach
 * protected data by calling the API directly.
 */
export default function ProtectedRoute({ requireAdmin = false, children }) {
  const { user, member, loading, isAdmin, isApproved, isLeader } = useAuth()

  if (loading) {
    return (
      <div className="page-shell flex min-h-[50vh] items-center justify-center py-20">
        <Spinner />
      </div>
    )
  }

  if (!user) {
    return (
      <Gate
        icon={Lock}
        title="Sign in required"
        body="This page is for Nexus Club members and staff. Sign in with your school account."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              to="/"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:border-accent-400"
            >
              Back to home
            </Link>
            <Link
              to={`/apply`}
              className="rounded-lg bg-accent-500 px-4 py-2.5 text-sm font-semibold text-navy-950 hover:bg-accent-400"
            >
              Apply to join
            </Link>
          </div>
        }
        note={
          ALLOWED_DOMAINS.length
            ? `Use your school account (@${ALLOWED_DOMAINS[0]}).`
            : 'Use your school Microsoft account.'
        }
      />
    )
  }

  if (requireAdmin && !isAdmin) {
    return (
      <Gate
        icon={ShieldAlert}
        title="Admin access only"
        body="This page is limited to administrators and teacher advisors. Your account does not have that role."
        action={
          <Link
            to={isLeader ? '/leader' : '/'}
            className="rounded-lg bg-accent-500 px-4 py-2.5 text-sm font-semibold text-navy-950 hover:bg-accent-400"
          >
            {isLeader ? 'Go to leader workspace' : 'Back to home'}
          </Link>
        }
        note={`Signed in as ${user.email}. Ask a teacher coordinator if you need access.`}
      />
    )
  }

  if (!requireAdmin && !(isAdmin || isLeader)) {
    return (
      <Gate
        icon={ShieldAlert}
        title="Leader workspace"
        body={
          isApproved
            ? 'Your membership is approved, but no leader tools are assigned to your account yet.'
            : member
              ? 'Your membership is not approved yet. You will get access after approval.'
              : 'This workspace is for approved student leaders. Apply to join Nexus Club first.'
        }
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              to="/"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:border-accent-400"
            >
              Back to home
            </Link>
            {!isApproved && (
              <Link
                to="/apply"
                className="rounded-lg bg-accent-500 px-4 py-2.5 text-sm font-semibold text-navy-950 hover:bg-accent-400"
              >
                {member ? 'Check application status' : 'Apply to join'}
              </Link>
            )}
          </div>
        }
        note={`Signed in as ${user.email}.`}
      />
    )
  }

  return children
}

function Gate({ icon: Icon, title, body, action, note }) {
  return (
    <div className="page-shell py-20">
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900">
          <Icon className="h-6 w-6 text-accent-400" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-xl text-navy-900">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
        <div className="mt-6">{action}</div>
        {note && <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">{note}</p>}
      </div>
    </div>
  )
}
