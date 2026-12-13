import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from './firebase'
import { normalizeEmail } from './utils'
import { seed } from '../data/seed'

/**
 * One data layer for both modes.
 * Firestore mode uses the modular SDK and the rules in firestore.rules.
 * Demo mode keeps the same shapes in localStorage so the whole app can be
 * reviewed, trained on and demoed before the Firebase project exists.
 */

// v2: public content starts empty, so old sample events and photos are dropped.
const LS_KEY = 'nexus:data:v2'
const wait = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms))

export const isDemoMode = !isFirebaseConfigured

function readLocal() {
  try {
    const raw = window.localStorage.getItem(LS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* storage blocked or corrupt — fall through to a fresh seed */
  }
  const fresh = JSON.parse(JSON.stringify(seed))
  writeLocal(fresh)
  return fresh
}

function writeLocal(data) {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(data))
  } catch {
    /* ignore quota errors in private browsing */
  }
}

export function resetDemoData() {
  try {
    window.localStorage.removeItem(LS_KEY)
  } catch {
    /* ignore */
  }
}

let localCache = null
function store() {
  if (!localCache) localCache = readLocal()
  return localCache
}

function localList(name) {
  return store()[name] ? [...store()[name]] : []
}

function localSave(name, item) {
  const data = store()
  const list = data[name] || []
  // Only match on an id that really exists — members are keyed by email.
  const index = item.id ? list.findIndex((row) => row.id === item.id) : -1
  if (index >= 0) list[index] = { ...list[index], ...item }
  else list.push(item)
  data[name] = list
  writeLocal(data)
}

function localUpdate(name, id, patch) {
  const data = store()
  data[name] = (data[name] || []).map((row) => (row.id === id ? { ...row, ...patch } : row))
  writeLocal(data)
}

function localRemove(name, id) {
  const data = store()
  data[name] = (data[name] || []).filter((row) => row.id !== id)
  writeLocal(data)
}

function makeId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function userError(message) {
  const error = new Error(message)
  error.userMessage = message
  return error
}

export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.userMessage) return error.userMessage
  const code = error?.code || ''
  if (code === 'permission-denied') {
    return 'You do not have permission for this action. Sign in with an approved account.'
  }
  if (code === 'already-exists') return 'This record already exists.'
  if (code === 'unavailable') return 'No connection to the server. Check your internet and try again.'
  if (code === 'auth/popup-closed-by-user') return 'Sign-in window closed. Please try again.'
  if (code === 'auth/account-exists-with-different-credential') {
    return 'This email already signed in with a different provider. Use that provider.'
  }
  return error?.message || fallback
}

/* ------------------------------------------------------------------ members */

export async function getMember(email) {
  const key = normalizeEmail(email)
  if (!key) return null
  if (isDemoMode) {
    await wait(60)
    return localList('members').find((m) => normalizeEmail(m.email) === key) || null
  }
  try {
    const snap = await getDoc(doc(db, 'members', key))
    return snap.exists() ? { email: key, ...snap.data() } : null
  } catch {
    return null
  }
}

export async function listMembers() {
  if (isDemoMode) {
    await wait()
    return localList('members').sort((a, b) => a.fullName.localeCompare(b.fullName))
  }
  const snap = await getDocs(collection(db, 'members'))
  return snap.docs.map((d) => ({ email: d.id, ...d.data() }))
}

export async function saveMember(email, patch, { create = false } = {}) {
  const key = normalizeEmail(email)
  // Only send the fields that changed: firestore.rules lets a member update
  // fullName, grade, notifications and displayPreferences, nothing else.
  const payload = { ...patch, updatedAt: new Date().toISOString() }
  if (isDemoMode) {
    await wait()
    const data = store()
    const list = data.members || []
    const index = list.findIndex((m) => normalizeEmail(m.email) === key)
    if (index >= 0) {
      list[index] = { ...list[index], ...payload, email: key }
    } else {
      list.push({ email: key, createdAt: new Date().toISOString(), ...payload })
    }
    data.members = list
    writeLocal(data)
    return
  }
  if (create) payload.email = key
  if (create) await setDoc(doc(db, 'members', key), payload, { merge: false })
  else await setDoc(doc(db, 'members', key), payload, { merge: true })
}

/* ------------------------------------------------------------- applications */

export async function listApplications() {
  if (isDemoMode) {
    await wait()
    return localList('applications').sort((a, b) =>
      String(b.createdAt).localeCompare(String(a.createdAt)),
    )
  }
  const snap = await getDocs(collection(db, 'applications'))
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
}

export async function listMyApplications(email) {
  const key = normalizeEmail(email)
  if (!key) return []
  if (isDemoMode) {
    await wait(60)
    return localList('applications').filter((a) => normalizeEmail(a.email) === key)
  }
  // The query is limited to this email, so firestore.rules allow it for the applicant.
  const snap = await getDocs(query(collection(db, 'applications'), where('email', '==', key)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function createApplication(form) {
  const payload = {
    fullName: form.fullName.trim(),
    email: normalizeEmail(form.email),
    grade: String(form.grade),
    track: form.track,
    preferredRole: form.track === 'leadership' ? form.preferredRole || '' : '',
    interests: form.interests || [],
    skills: (form.skills || '').trim(),
    motivation: form.motivation.trim(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  }
  if (isDemoMode) {
    await wait(300)
    const existing = localList('applications').find(
      (a) =>
        normalizeEmail(a.email) === payload.email &&
        (a.status === 'pending' || a.status === 'approved'),
    )
    if (existing) throw userError('You already have an application on record for this email.')
    localSave('applications', { id: makeId(), ...payload })
    return payload
  }
  const id = `${payload.email.replace(/[^a-z0-9]/g, '_')}_${Date.now().toString(36)}`
  await setDoc(doc(db, 'applications', id), payload)
  return payload
}

export async function updateApplication(id, patch) {
  if (isDemoMode) {
    await wait()
    localUpdate('applications', id, patch)
    return
  }
  await updateDoc(doc(db, 'applications', id), patch)
}

/* ------------------------------------------- membership registration form */

/** A full membership registration, with optional leadership answers. */
export async function createMembershipRequest(form) {
  const leader = form.leaderWanted === 'yes'
  const text = (value, max) => String(value || '').trim().slice(0, max)
  const payload = {
    fullName: text(form.fullName, 120),
    className: text(form.className, 20),
    compId: text(form.compId, 40),
    email: normalizeEmail(form.email),
    parentPhone: text(form.parentPhone, 30),
    personalPhone: text(form.personalPhone, 30),
    grade: String(form.grade || ''),
    interests: form.interests || [],
    whyJoin: text(form.whyJoin, 2000),
    schoolProblem: text(form.schoolProblem, 2000),
    proofLinks: text(form.proofLinks, 1000),
    proofNote: text(form.proofNote, 1200),
    proofImage: String(form.proofImage || '').slice(0, 420000),
    leaderWanted: leader,
    leaderPosition: leader ? text(form.leaderPosition, 60) : '',
    leaderVision: leader ? text(form.leaderVision, 2000) : '',
    leaderExperience: leader ? text(form.leaderExperience, 1200) : '',
    leaderHours: leader ? text(form.leaderHours, 30) : '',
    leaderProof: leader ? text(form.leaderProof, 1000) : '',
    leaderReference: leader ? text(form.leaderReference, 120) : '',
    agreedMemberRules: form.memberTerms === true,
    agreedLeaderRules: leader ? form.leaderTerms === true : false,
    status: 'pending',
    createdAt: new Date().toISOString(),
  }
  if (!payload.fullName || !payload.email) throw userError('Name and school email are required.')
  if (isDemoMode) {
    await wait(300)
    const duplicate = localList('membershipRequests').find(
      (row) => normalizeEmail(row.email) === payload.email && row.status === 'pending',
    )
    if (duplicate) {
      throw userError('A registration from this email is already waiting for review.')
    }
    localSave('membershipRequests', { id: makeId(), ...payload })
    return payload
  }
  const ref = doc(collection(db, 'membershipRequests'))
  await setDoc(ref, payload)
  return { id: ref.id, ...payload }
}

export async function listMembershipRequests() {
  if (isDemoMode) {
    await wait()
    return localList('membershipRequests').sort((a, b) =>
      String(b.createdAt).localeCompare(String(a.createdAt)),
    )
  }
  const snap = await getDocs(collection(db, 'membershipRequests'))
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
}

export async function updateMembershipRequest(id, patch) {
  if (isDemoMode) {
    await wait()
    localUpdate('membershipRequests', id, patch)
    return
  }
  await updateDoc(doc(db, 'membershipRequests', id), patch)
}

/* -------------------------------------------------------------- calendar */

export async function listEvents({ includeDrafts = false } = {}) {
  if (isDemoMode) {
    await wait()
    const rows = localList('events')
    return includeDrafts ? rows : rows.filter((e) => e.status === 'published')
  }
  const ref = collection(db, 'events')
  const snap = await getDocs(includeDrafts ? ref : query(ref, where('status', '==', 'published')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function saveEvent(data, id) {
  const payload = {
    ...data,
    capacity: Number(data.capacity) || 0,
    updatedAt: new Date().toISOString(),
  }
  if (isDemoMode) {
    await wait()
    if (id) {
      localUpdate('events', id, payload)
      return id
    }
    const newId = makeId()
    localSave('events', {
      id: newId,
      registrationCount: 0,
      createdAt: new Date().toISOString(),
      ...payload,
    })
    return newId
  }
  if (id) {
    const { registrationCount, id: _id, createdAt: _createdAt, ...rest } = payload
    await setDoc(doc(db, 'events', id), rest, { merge: true })
    return id
  }
  const ref = doc(collection(db, 'events'))
  await setDoc(ref, {
    ...payload,
    registrationCount: 0,
    createdAt: new Date().toISOString(),
  })
  return ref.id
}

export async function deleteEvent(id) {
  if (isDemoMode) {
    await wait()
    localRemove('events', id)
    return
  }
  await deleteDoc(doc(db, 'events', id))
}

export async function listRegistrations({ eventId } = {}) {
  if (isDemoMode) {
    await wait()
    const rows = localList('registrations')
    return eventId ? rows.filter((r) => r.eventId === eventId) : rows
  }
  const ref = collection(db, 'registrations')
  const snap = await getDocs(eventId ? query(ref, where('eventId', '==', eventId)) : ref)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * Register a student.
 * The registration document id is "<eventId>__<email>", so the database itself
 * blocks a duplicate sign-up and the event counter is incremented atomically.
 */
export async function registerForEvent(event, form, { isApprovedMember = false } = {}) {
  const email = normalizeEmail(form.email)
  if (!event?.id) throw userError('Event not found.')
  if (event.membersOnly && !isApprovedMember) {
    throw userError('This event is for approved members. Sign in, or apply to join first.')
  }
  if (!email) throw userError('Enter your email address.')
  if (!form.name?.trim()) throw userError('Enter your full name.')
  if (!form.compId?.trim()) throw userError('Enter your Comp ID.')
  if (!form.grade) throw userError('Select your grade.')

  const payload = {
    eventId: event.id,
    eventTitle: event.title,
    name: form.name.trim(),
    email,
    compId: String(form.compId || '').trim().slice(0, 40),
    grade: String(form.grade),
    notes: (form.notes || '').trim(),
    memberEmail: isApprovedMember ? email : '',
    createdAt: new Date().toISOString(),
  }
  const registrationId = `${event.id}__${email.replace(/[^a-z0-9@._-]/g, '_')}`

  if (isDemoMode) {
    await wait(320)
    const data = store()
    if ((data.registrations || []).some((r) => r.id === registrationId)) {
      throw userError('This email is already registered for this event.')
    }
    const live = (data.events || []).find((e) => e.id === event.id)
    if (!live) throw userError('Event not found.')
    if (live.capacity && (live.registrationCount || 0) >= live.capacity) {
      throw userError('This event is full. Join the waiting list by contacting the club.')
    }
    localSave('registrations', { id: registrationId, ...payload })
    localUpdate('events', event.id, { registrationCount: (live.registrationCount || 0) + 1 })
    return registrationId
  }

  const eventRef = doc(db, 'events', event.id)
  const registrationRef = doc(db, 'registrations', registrationId)

  try {
    await runTransaction(db, async (tx) => {
      const eventSnap = await tx.get(eventRef)
      if (!eventSnap.exists()) throw userError('Event not found.')
      const live = eventSnap.data()
      if (live.status !== 'published') throw userError('This event is not open yet.')
      if (live.membersOnly && !isApprovedMember) {
        throw userError('This event is for approved members only.')
      }
      const count = Number(live.registrationCount || 0)
      if (live.capacity && count >= live.capacity) {
        throw userError('This event is full. Contact the club to join the waiting list.')
      }
      tx.set(registrationRef, payload)
      tx.update(eventRef, { registrationCount: count + 1 })
    })
  } catch (error) {
    if (error?.code === 'permission-denied' || error?.code === 'already-exists') {
      throw userError('This email is already registered for this event, or sign-ups are closed.')
    }
    throw error
  }
  return registrationId
}

/* ------------------------------------------------------- showcase content */

const CONTENT = {
  news: { permission: 'canManageNews', publicField: 'published' },
  activities: { permission: 'canManageActivities', publicField: 'published' },
  hallOfFame: { permission: 'canManageHallOfFame', publicField: 'published' },
  leaders: { permission: null, publicField: 'published' },
}

export async function listContent(name, { includeDrafts = false } = {}) {
  const meta = CONTENT[name]
  if (!meta) throw new Error(`Unknown collection: ${name}`)
  if (isDemoMode) {
    await wait()
    const rows = localList(name)
    return includeDrafts ? rows : rows.filter((row) => row[meta.publicField] !== false)
  }
  const ref = collection(db, name)
  const snap = await getDocs(
    includeDrafts ? ref : query(ref, where(meta.publicField, '==', true)),
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function saveContent(name, data, id) {
  if (!CONTENT[name]) throw new Error(`Unknown collection: ${name}`)
  const payload = { ...data, updatedAt: new Date().toISOString() }
  if (isDemoMode) {
    await wait()
    if (id) {
      localUpdate(name, id, payload)
      return id
    }
    const newId = makeId()
    localSave(name, { id: newId, createdAt: new Date().toISOString(), ...payload })
    return newId
  }
  if (id) {
    const { id: _id, createdAt: _createdAt, ...rest } = payload
    await setDoc(doc(db, name, id), rest, { merge: true })
    return id
  }
  const ref = doc(collection(db, name))
  await setDoc(ref, { ...payload, createdAt: new Date().toISOString() })
  return ref.id
}

export async function deleteContent(name, id) {
  if (isDemoMode) {
    await wait()
    localRemove(name, id)
    return
  }
  await deleteDoc(doc(db, name, id))
}

/* ---------------------------------------------------------- contact inbox */

export async function listContactMessages() {
  if (isDemoMode) {
    await wait()
    return localList('contact_messages').sort((a, b) =>
      String(b.createdAt).localeCompare(String(a.createdAt)),
    )
  }
  const snap = await getDocs(collection(db, 'contact_messages'))
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
}

export async function createContactMessage(form) {
  const payload = {
    name: form.name.trim(),
    email: normalizeEmail(form.email),
    topic: form.topic,
    message: form.message.trim(),
    status: 'new',
    createdAt: new Date().toISOString(),
  }
  if (isDemoMode) {
    await wait(320)
    localSave('contact_messages', { id: makeId(), ...payload })
    return
  }
  await setDoc(doc(collection(db, 'contact_messages')), payload)
}

export async function updateContactMessage(id, patch) {
  if (isDemoMode) {
    await wait()
    localUpdate('contact_messages', id, patch)
    return
  }
  await updateDoc(doc(db, 'contact_messages', id), patch)
}

export async function deleteContactMessage(id) {
  if (isDemoMode) {
    await wait()
    localRemove('contact_messages', id)
    return
  }
  await deleteDoc(doc(db, 'contact_messages', id))
}

/* ------------------------------------------------------------ site options */

/** Branding lives in a single public document: settings/branding. */
export async function getSiteSettings() {
  if (isDemoMode) {
    await wait(40)
    return { ...(store().settings || {}) }
  }
  try {
    const snap = await getDoc(doc(db, 'settings', 'branding'))
    return snap.exists() ? snap.data() : {}
  } catch {
    return {}
  }
}

export async function saveSiteSettings(patch) {
  const payload = { ...patch, updatedAt: new Date().toISOString() }
  if (isDemoMode) {
    await wait(200)
    const data = store()
    data.settings = { ...(data.settings || {}), ...payload }
    writeLocal(data)
    return
  }
  await setDoc(doc(db, 'settings', 'branding'), payload, { merge: true })
}

/* ------------------------------------------------------------- page copy */

/** Editable page text, for example pages/about. Public read, admin write. */
export async function getPageContent(pageId) {
  if (isDemoMode) {
    await wait(40)
    return { ...((store().pages || {})[pageId] || {}) }
  }
  try {
    const snap = await getDoc(doc(db, 'pages', pageId))
    return snap.exists() ? snap.data() : {}
  } catch {
    return {}
  }
}

export async function savePageContent(pageId, data) {
  const payload = { ...data, updatedAt: new Date().toISOString() }
  if (isDemoMode) {
    await wait(200)
    const storeData = store()
    storeData.pages = { ...(storeData.pages || {}), [pageId]: payload }
    writeLocal(storeData)
    return
  }
  await setDoc(doc(db, 'pages', pageId), payload, { merge: false })
}

export async function resetPageContent(pageId) {
  if (isDemoMode) {
    await wait(150)
    const storeData = store()
    if (storeData.pages) delete storeData.pages[pageId]
    writeLocal(storeData)
    return
  }
  await deleteDoc(doc(db, 'pages', pageId))
}

/* ------------------------------------------------------------- page photos */

// The admin Photos tab reads `includePending` and saves its decision with
// reviewPhoto. Nothing reaches the public page before school approval.
export async function listPhotos({ includePending = false } = {}) {
  if (isDemoMode) {
    await wait()
    const rows = localList('photos')
    return includePending ? rows : rows.filter((row) => row.schoolApproved === true)
  }
  const ref = collection(db, 'photos')
  const snap = await getDocs(
    includePending ? ref : query(ref, where('schoolApproved', '==', true)),
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * Send one photo to a page slot. The record always starts unapproved and
 * pending, so an admin or advisor must review it before it is public.
 */
export async function submitPhoto(data) {
  const payload = {
    slot: String(data.slot || '').slice(0, 80),
    slotLabel: String(data.slotLabel || '').slice(0, 120),
    caption: String(data.caption || '').trim().slice(0, 200),
    image: data.image,
    fileName: String(data.fileName || '').slice(0, 120),
    fileType: data.fileType || 'image/jpeg',
    size: Number(data.size) || 0,
    uploaderEmail: normalizeEmail(data.uploaderEmail),
    uploaderName: String(data.uploaderName || '').slice(0, 120),
    schoolApproved: false,
    status: 'pending',
    createdAt: new Date().toISOString(),
  }
  if (isDemoMode) {
    await wait(300)
    const id = makeId()
    localSave('photos', { id, ...payload })
    return id
  }
  const ref = doc(collection(db, 'photos'))
  await setDoc(ref, payload)
  return ref.id
}

export async function reviewPhoto(id, { schoolApproved }) {
  const approved = Boolean(schoolApproved)
  const patch = {
    schoolApproved: approved,
    status: approved ? 'approved' : 'rejected',
    reviewedAt: new Date().toISOString(),
  }
  if (isDemoMode) {
    await wait(150)
    localUpdate('photos', id, patch)
    return
  }
  await updateDoc(doc(db, 'photos', id), patch)
}

export async function deletePhoto(id) {
  if (isDemoMode) {
    await wait(150)
    localRemove('photos', id)
    return
  }
  await deleteDoc(doc(db, 'photos', id))
}

/* -------------------------------------------------------------- demo seed */

/** Admin action: copy the sample content into the live database. */
export async function loadSampleContent() {
  const collections = ['events', 'activities', 'hallOfFame', 'news', 'leaders']
  if (isDemoMode) {
    await wait(300)
    localCache = null
    writeLocal(JSON.parse(JSON.stringify(seed)))
    return collections.reduce((sum, name) => sum + seed[name].length, 0)
  }
  let count = 0
  for (const name of collections) {
    for (const item of seed[name]) {
      const { id, ...rest } = item
      await setDoc(doc(db, name, id), rest, { merge: true })
      count += 1
    }
  }
  return count
}
