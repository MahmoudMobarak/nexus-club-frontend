import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth'
import {
  auth,
  googleProvider,
  microsoftProvider,
  isFirebaseConfigured,
} from '../lib/firebase'
import { getMember } from '../lib/api'
import { normalizeEmail, isSchoolEmail } from '../lib/utils'
import { EMPTY_PERMISSIONS } from '../lib/constants'
import { demoAccounts } from '../data/seed'

const AuthContext = createContext(null)
const DEMO_USER_KEY = 'nexus:demo-user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [member, setMember] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    if (isFirebaseConfigured) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (!firebaseUser) {
          setUser(null)
          setMember(null)
          setLoading(false)
          return
        }
        const email = normalizeEmail(firebaseUser.email)
        setUser({
          email,
          displayName: firebaseUser.displayName || email,
          photoURL: firebaseUser.photoURL || '',
          provider: firebaseUser.providerData?.[0]?.providerId || 'google.com',
        })
        const record = await getMember(email)
        setMember(record)
        setLoading(false)
      })
      return unsubscribe
    }

    // Demo mode: keep the chosen demo identity across reloads.
    let stored = null
    try {
      stored = JSON.parse(window.localStorage.getItem(DEMO_USER_KEY) || 'null')
    } catch {
      stored = null
    }
    if (stored?.email) {
      setUser({ ...stored, displayName: stored.displayName || stored.email })
      getMember(stored.email).then((record) => {
        setMember(record)
        setLoading(false)
      })
    } else {
      setLoading(false)
    }
    return undefined
  }, [])

  const signInWithGoogle = useCallback(async () => {
    setAuthError('')
    if (!isFirebaseConfigured) throw new Error('Firebase is not configured.')
    const result = await signInWithPopup(auth, googleProvider)
    return result.user
  }, [])

  const signInWithMicrosoft = useCallback(async () => {
    setAuthError('')
    if (!isFirebaseConfigured) throw new Error('Firebase is not configured.')
    const result = await signInWithPopup(auth, microsoftProvider)
    return result.user
  }, [])

  /** Demo only: pick one of the seeded accounts. Never available with Firebase. */
  const signInDemo = useCallback(async (email) => {
    if (isFirebaseConfigured) return
    const key = normalizeEmail(email)
    const record = await getMember(key)
    const identity = {
      email: key,
      displayName: record?.fullName || key,
      photoURL: '',
      demo: true,
    }
    try {
      window.localStorage.setItem(DEMO_USER_KEY, JSON.stringify(identity))
    } catch {
      /* ignore */
    }
    setUser(identity)
    setMember(record)
    setAuthError('')
  }, [])

  /**
   * Username and password sign-in. The app picks the system from the input:
   * a school email goes to Microsoft, anything else uses email and password.
   */
  const signInWithPassword = useCallback(
    async (identifier, password) => {
      setAuthError('')
      const raw = String(identifier || '').trim()
      const secret = String(password || '')
      if (!raw) throw new Error('Enter your email or username.')
      if (secret.length < 4) throw new Error('Enter your password (4 characters or more).')

      const key = normalizeEmail(raw)
      const username = key.split('@')[0]

      if (!isFirebaseConfigured) {
        const account = demoAccounts.find(
          (entry) => entry.email === key || entry.email.split('@')[0] === username,
        )
        if (!account) {
          throw new Error(
            'No account with that username. Preview accounts: admin, advisor, leader, member, applicant.',
          )
        }
        await signInDemo(account.email)
        return
      }

      if (isSchoolEmail(key)) {
        throw new Error('This is a school account. Sign in with Microsoft instead.')
      }
      const result = await signInWithEmailAndPassword(auth, key, secret)
      return result.user
    },
    [signInDemo],
  )

  const signOutUser = useCallback(async () => {
    if (isFirebaseConfigured) {
      await firebaseSignOut(auth)
    } else {
      try {
        window.localStorage.removeItem(DEMO_USER_KEY)
      } catch {
        /* ignore */
      }
      setUser(null)
      setMember(null)
    }
  }, [])

  const refreshMember = useCallback(async () => {
    if (!user?.email) return null
    const record = await getMember(user.email)
    setMember(record)
    return record
  }, [user?.email])

  const value = useMemo(() => {
    const role = member?.status === 'approved' ? member?.role || 'member' : 'guest'
    const isApproved = member?.status === 'approved'
    const isAdmin = isApproved && (role === 'admin' || role === 'advisor')
    const isLeader = isApproved && role === 'leader'
    const permissions = { ...EMPTY_PERMISSIONS, ...(member?.accessPermissions || {}) }
    const can = (permission) => isAdmin || (isLeader && permissions[permission] === true)
    const isStaff = isAdmin

    return {
      user,
      member,
      role,
      permissions,
      loading,
      authError,
      setAuthError,
      isApproved,
      isAdmin,
      isLeader,
      isStaff,
      can,
      hasWorkspace:
        isAdmin ||
        isLeader,
      displayName: member?.fullName || user?.displayName || '',
      photoURL: user?.photoURL || '',
      signInWithGoogle,
      signInWithMicrosoft,
      signInWithPassword,
      signInDemo,
      signOutUser,
      refreshMember,
      isDemoMode: !isFirebaseConfigured,
    }
  }, [
    user,
    member,
    loading,
    authError,
    signInWithGoogle,
    signInWithMicrosoft,
    signInWithPassword,
    signInDemo,
    signOutUser,
    refreshMember,
  ])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
