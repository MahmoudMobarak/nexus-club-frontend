import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { isFirebaseConfigured } from '../lib/firebase'
import { NAV_LINKS, ROLE_LABELS } from '../lib/constants'
import { cn, initials } from '../lib/utils'
import { buttonStyles } from './ui'
import ClubLogo from './ClubLogo'
import SignInModal from './SignInModal'
import MemberGate from './MemberGate'

export default function Navbar() {
  const { user, member, isAdmin, hasWorkspace, signOutUser, loading } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [signInOpen, setSignInOpen] = useState(false)
  const [gateOpen, setGateOpen] = useState(false)
  const menuRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setMobileOpen(false)
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [menuOpen])

  const displayName = member?.fullName || user?.displayName || user?.email || ''
  const roleLabel = member?.status === 'approved' ? ROLE_LABELS[member.role] : 'Pending member'

  return (
    <>
      {isFirebaseConfigured ? null : (
        <div className="bg-gold/15 text-center text-[11px] font-semibold text-gold-300">
          <span className="page-shell block py-1.5">
            Preview mode · sample data · connect Firebase to go live
          </span>
        </div>
      )}
      <header className="sticky top-0 z-40 border-b border-slate-700/60 bg-navy-900/95 backdrop-blur">
        <div className="page-shell flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Nexus Club home">
            <ClubLogo className="h-9 w-9" />
            <span className="leading-none">
              <span className="block font-display text-[17px] font-extrabold tracking-tight text-white">
                NEXUS<span className="text-accent-400">.</span>
              </span>
              <span className="mt-1 block whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400 sm:tracking-[0.16em]">
                Westminster Dubai
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-2.5 py-2 text-[13px] font-medium transition',
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/apply"
              className={buttonStyles('primary', 'sm', 'hidden sm:inline-flex')}
            >
              Apply to join
            </Link>

            {loading ? (
              <div className="h-9 w-9 animate-pulse rounded-full bg-white/10" aria-hidden="true" />
            ) : user ? (
              <div className="relative" ref={menuRef}>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setGateOpen(true)
                    }}
                    aria-label="Member settings"
                    title="Member settings"
                    className="hidden rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white sm:block"
                  >
                    <Settings className="h-[18px] w-[18px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((open) => !open)}
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 rounded-full border border-slate-600/60 bg-white/5 p-1 pr-2 transition hover:border-accent-400/60"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-500 text-[11px] font-bold text-navy-950">
                      {initials(displayName) || <UserRound className="h-4 w-4" />}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  </button>
                </div>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 animate-fade-up overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
                  >
                    <div className="border-b border-slate-100 px-4 py-3">
                      <p className="truncate text-sm font-semibold text-ink">{displayName}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{roleLabel}</p>
                      {member?.status === 'pending' && (
                        <p className="mt-1 text-[11px] font-semibold text-amber-600">
                          Approval pending
                        </p>
                      )}
                    </div>
                    <div className="p-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false)
                          setGateOpen(true)
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-ink"
                      >
                        <Settings className="h-4 w-4" aria-hidden="true" />
                        Member settings
                      </button>
                      {hasWorkspace && (
                        <MenuLink
                          to="/leader"
                          icon={LayoutDashboard}
                          onClick={() => setMenuOpen(false)}
                        >
                          Leader workspace
                        </MenuLink>
                      )}
                      {isAdmin && (
                        <MenuLink to="/admin" icon={ShieldCheck} onClick={() => setMenuOpen(false)}>
                          Admin page
                        </MenuLink>
                      )}
                      <button
                        type="button"
                        role="menuitem"
                        onClick={async () => {
                          setMenuOpen(false)
                          await signOutUser()
                          navigate('/')
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSignInOpen(true)}
                className={buttonStyles('outlineDark', 'sm')}
              >
                Sign in
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="animate-fade-in border-t border-slate-700/60 bg-navy-900 lg:hidden">
            <nav className="page-shell grid gap-1 py-3" aria-label="Mobile">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2.5 text-sm font-medium',
                      isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5',
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-2 grid gap-2 border-t border-slate-700/60 pt-3">
                <Link to="/apply" className={buttonStyles('primary', 'md')}>
                  Apply to join
                </Link>
                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      setGateOpen(true)
                    }}
                    className={buttonStyles('outlineDark', 'md')}
                  >
                    <Settings className="h-4 w-4" /> Member settings
                  </button>
                )}
                {hasWorkspace && (
                  <Link to="/leader" className={buttonStyles('outlineDark', 'md')}>
                    Leader workspace
                  </Link>
                )}
                {isAdmin && (
                  <Link to="/admin" className={buttonStyles('outlineDark', 'md')}>
                    Admin page
                  </Link>
                )}
                {!user && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      setSignInOpen(true)
                    }}
                    className={buttonStyles('outlineDark', 'md')}
                  >
                    Sign in
                  </button>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
      <MemberGate
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onSignIn={() => setSignInOpen(true)}
      />
    </>
  )
}

function MenuLink({ to, icon: Icon, children, onClick }) {
  return (
    <Link
      to={to}
      role="menuitem"
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-ink"
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {children}
    </Link>
  )
}
