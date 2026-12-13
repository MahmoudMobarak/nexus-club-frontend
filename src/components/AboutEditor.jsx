import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUp, ExternalLink, Plus, RotateCcw, Save, Trash2 } from 'lucide-react'
import { aboutDefaults } from '../data/aboutDefaults'
import { errorMessage, getPageContent, resetPageContent, savePageContent } from '../lib/api'
import { splitLines } from '../lib/utils'
import { Alert, Button, Card, Field, Input, Spinner, Textarea } from './ui'

const GROUPS = [
  { key: 'hero', label: 'Hero' },
  { key: 'art', label: 'Hero art' },
  { key: 'community', label: 'Principle' },
  { key: 'memories', label: 'Memories' },
  { key: 'faq', label: 'FAQ' },
  { key: 'closing', label: 'Closing' },
]

const SECTIONS = [
  {
    key: 'hero',
    group: 'hero',
    label: 'Hero banner',
    hint: 'The first block at the top of the page.',
    kind: 'object',
    fields: [
      { key: 'eyebrow', label: 'Small label above the title' },
      { key: 'title', label: 'Page title', type: 'textarea', rows: 2 },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea', rows: 3 },
      { key: 'mission', label: 'Mission snapshot', type: 'textarea', rows: 3 },
    ],
  },
  {
    key: 'art',
    group: 'art',
    label: 'Robot image',
    hint: 'The page uses /media/mascot.png. Change the link or empty it to show the built-in drawing.',
    kind: 'object',
    fields: [
      { key: 'image', label: 'Image link', hint: 'Empty = built-in drawing.' },
      { key: 'alt', label: 'Image description (for screen readers)', hint: 'Leave empty if the image is decoration only.' },
    ],
  },
  {
    key: 'community',
    group: 'community',
    label: 'Principle block',
    hint: 'The "By the School Community" heading and its opening text.',
    kind: 'object',
    fields: [
      { key: 'title', label: 'Heading' },
      { key: 'lead', label: 'Opening text', type: 'textarea', rows: 7 },
      { key: 'platform', label: 'Second paragraph', type: 'textarea', rows: 4 },
    ],
  },
  {
    key: 'focus',
    group: 'community',
    label: 'Five focus areas',
    hint: 'Sustainability, Wellbeing, Technology, Infrastructure and Everyday campus experiences.',
    kind: 'list',
    item: 'focus area',
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'body', label: 'One short line', type: 'textarea', rows: 2 },
    ],
  },
  {
    key: 'extras',
    group: 'community',
    label: 'Beyond the campus',
    hint: 'Competitions, partnerships, practical experience and representing the school.',
    kind: 'list',
    item: 'extra',
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'body', label: 'One short line', type: 'textarea', rows: 2 },
    ],
  },
  {
    key: 'memories',
    group: 'memories',
    label: 'Memories photos',
    hint: 'Row 1 is photo spot 1, row 2 is photo spot 2, and so on. An approved upload replaces the image.',
    kind: 'list',
    item: 'photo',
    fields: [
      { key: 'src', label: 'Image link', hint: 'Use /media/name.jpg for a file in public/media.' },
      { key: 'caption', label: 'Caption' },
      { key: 'date', label: 'Date (YYYY-MM-DD)' },
    ],
  },
  {
    key: 'faq',
    group: 'faq',
    label: 'Questions and answers',
    hint: 'Shown as an open and close list on the page.',
    kind: 'list',
    item: 'question',
    fields: [
      { key: 'question', label: 'Question' },
      { key: 'answer', label: 'Answer', type: 'textarea', rows: 3 },
    ],
  },
  {
    key: 'cta',
    group: 'closing',
    label: 'Closing block',
    hint: 'The last block on the page.',
    kind: 'object',
    fields: [
      { key: 'title', label: 'Heading' },
      { key: 'body', label: 'Text', type: 'textarea', rows: 3 },
    ],
  },
]

function blankItem(section) {
  return section.fields.reduce((acc, field) => {
    acc[field.key] = field.type === 'lines' ? [] : ''
    return acc
  }, {})
}

export default function AboutEditor() {
  const [content, setContent] = useState(aboutDefaults)
  const [savedJson, setSavedJson] = useState(JSON.stringify(aboutDefaults))
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [group, setGroup] = useState('hero')

  useEffect(() => {
    let alive = true
    getPageContent('about')
      .then((saved) => {
        if (!alive) return
        const merged = { ...aboutDefaults, ...(saved || {}) }
        setContent(merged)
        setSavedJson(JSON.stringify(merged))
      })
      .catch((err) => alive && setError(errorMessage(err)))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  const dirty = useMemo(() => JSON.stringify(content) !== savedJson, [content, savedJson])
  const sections = SECTIONS.filter((section) => section.group === group)

  const save = async () => {
    setSaving(true)
    setError('')
    setNotice('')
    try {
      await savePageContent('about', content)
      setSavedJson(JSON.stringify(content))
      setNotice('Saved. The About page now shows this text.')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const reset = async () => {
    if (!window.confirm('Reset the About page to the original text? Your edits will be removed.')) {
      return
    }
    setSaving(true)
    setError('')
    setNotice('')
    try {
      await resetPageContent('about')
      setContent(aboutDefaults)
      setSavedJson(JSON.stringify(aboutDefaults))
      setNotice('The About page is back to the original text.')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const setTop = (key, value) => setContent((current) => ({ ...current, [key]: value }))

  const setItem = (key, index, patch) =>
    setContent((current) => ({
      ...current,
      [key]: (current[key] || []).map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }))

  const removeItem = (key, index) =>
    setContent((current) => ({
      ...current,
      [key]: (current[key] || []).filter((_, i) => i !== index),
    }))

  const moveItem = (key, index, direction) =>
    setContent((current) => {
      const list = [...(current[key] || [])]
      const target = index + direction
      if (target < 0 || target >= list.length) return current
      ;[list[index], list[target]] = [list[target], list[index]]
      return { ...current, [key]: list }
    })

  const addItem = (section) =>
    setContent((current) => ({
      ...current,
      [section.key]: [...(current[section.key] || []), blankItem(section)],
    }))

  if (loading) return <Spinner />

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base text-navy-900">About page text</h3>
            <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600">
              Pick a tab, change the text, then press Save. The page updates at once.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/about"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-ink hover:border-accent-400"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View page
            </Link>
            <Button variant="outline" size="sm" onClick={reset} disabled={saving}>
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </Button>
            <Button size="sm" onClick={save} loading={saving}>
              <Save className="h-3.5 w-3.5" /> Save changes
            </Button>
          </div>
        </div>

        {dirty && !notice && (
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
            You have unsaved changes.
          </p>
        )}
        {notice && (
          <Alert tone="success" className="mt-3">
            {notice}
          </Alert>
        )}
        {error && (
          <Alert tone="error" className="mt-3">
            {error}
          </Alert>
        )}
      </Card>

      <div
        role="tablist"
        aria-label="About page sections"
        className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5"
      >
        {GROUPS.map((item) => {
          const active = item.key === group
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setGroup(item.key)}
              className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <div className="space-y-4">
        {sections.map((section) => (
          <Card key={section.key} className="p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-sm font-bold text-navy-900">{section.label}</h4>
              {section.kind === 'list' && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                  {(content[section.key] || []).length} items
                </span>
              )}
            </div>
            {section.hint && <p className="mt-0.5 text-xs text-slate-500">{section.hint}</p>}

            <div className="mt-4">
              {section.kind === 'text' && (
                <Textarea
                  rows={section.rows || 3}
                  value={content[section.key] || ''}
                  onChange={(event) => setTop(section.key, event.target.value)}
                  aria-label={section.label}
                />
              )}

              {section.kind === 'lines' && (
                <Field label="One item per line" hint="Each line becomes a bullet or a card.">
                  <Textarea
                    rows={Math.max(4, (content[section.key] || []).length + 1)}
                    value={(content[section.key] || []).join('\n')}
                    onChange={(event) => setTop(section.key, splitLines(event.target.value))}
                  />
                </Field>
              )}

              {section.kind === 'object' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {section.fields.map((field) => (
                    <Field
                      key={field.key}
                      label={field.label}
                      hint={field.hint}
                      className={field.type === 'textarea' ? 'sm:col-span-2' : ''}
                    >
                      {field.type === 'textarea' ? (
                        <Textarea
                          rows={field.rows || 3}
                          value={content[section.key]?.[field.key] || ''}
                          onChange={(event) =>
                            setTop(section.key, {
                              ...(content[section.key] || {}),
                              [field.key]: event.target.value,
                            })
                          }
                        />
                      ) : (
                        <Input
                          value={content[section.key]?.[field.key] || ''}
                          onChange={(event) =>
                            setTop(section.key, {
                              ...(content[section.key] || {}),
                              [field.key]: event.target.value,
                            })
                          }
                        />
                      )}
                    </Field>
                  ))}
                </div>
              )}

              {section.kind === 'list' && (
                <div className="space-y-3">
                  {(content[section.key] || []).length === 0 && (
                    <p className="rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-xs text-slate-500">
                      No {section.item} yet. Use the button below to add one.
                    </p>
                  )}

                  {(content[section.key] || []).map((item, index) => (
                    <div
                      key={index}
                      className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5"
                    >
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {section.item} {index + 1}
                        </p>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => moveItem(section.key, index, -1)}
                            disabled={index === 0}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-white hover:text-ink disabled:opacity-30"
                            aria-label={`Move ${section.item} up`}
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveItem(section.key, index, 1)}
                            disabled={index === (content[section.key] || []).length - 1}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-white hover:text-ink disabled:opacity-30"
                            aria-label={`Move ${section.item} down`}
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(section.key, index)}
                            className="rounded-md p-1.5 text-rose-500 hover:bg-rose-50"
                            aria-label={`Remove ${section.item}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        {section.fields.map((field) => (
                          <Field
                            key={field.key}
                            label={field.label}
                            hint={field.hint}
                            className={
                              field.type === 'textarea' || field.type === 'lines'
                                ? 'sm:col-span-2'
                                : ''
                            }
                          >
                            {field.type === 'lines' ? (
                              <Textarea
                                rows={3}
                                value={(item[field.key] || []).join('\n')}
                                onChange={(event) =>
                                  setItem(section.key, index, {
                                    [field.key]: splitLines(event.target.value),
                                  })
                                }
                                placeholder="One item per line"
                              />
                            ) : field.type === 'textarea' ? (
                              <Textarea
                                rows={field.rows || 2}
                                value={item[field.key] || ''}
                                onChange={(event) =>
                                  setItem(section.key, index, { [field.key]: event.target.value })
                                }
                              />
                            ) : (
                              <Input
                                value={item[field.key] || ''}
                                onChange={(event) =>
                                  setItem(section.key, index, { [field.key]: event.target.value })
                                }
                              />
                            )}
                          </Field>
                        ))}
                      </div>
                    </div>
                  ))}

                  <Button variant="outline" size="sm" onClick={() => addItem(section)}>
                    <Plus className="h-3.5 w-3.5" /> Add {section.item}
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur">
        <p className="text-xs text-slate-500">{dirty ? 'Unsaved changes.' : 'All changes saved.'}</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={reset} disabled={saving}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
          <Button size="sm" onClick={save} loading={saving}>
            <Save className="h-3.5 w-3.5" /> Save changes
          </Button>
        </div>
      </div>
    </div>
  )
}
