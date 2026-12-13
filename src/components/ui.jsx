import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, ChevronRight, Loader2, X } from 'lucide-react'
import { cn } from '../lib/utils'

/* ------------------------------------------------------------------ button */

const buttonVariants = {
  primary:
    'bg-accent-500 text-navy-950 hover:bg-accent-400 active:bg-accent-600 shadow-lg shadow-accent-500/20',
  gold: 'bg-gold text-navy-950 hover:bg-gold-400 shadow-lg shadow-gold/20',
  dark: 'bg-navy-900 text-white hover:bg-navy-800 border border-slate-700/60',
  outline: 'border border-slate-300 bg-white text-ink hover:border-accent-500 hover:text-accent-700',
  outlineDark:
    'border border-slate-600/70 bg-white/5 text-slate-100 hover:border-accent-400 hover:text-accent-300',
  ghost: 'text-slate-300 hover:bg-white/5 hover:text-white',
  ghostLight: 'text-slate-600 hover:bg-slate-100 hover:text-ink',
  danger: 'bg-rose-600 text-white hover:bg-rose-500',
  success: 'bg-emerald-600 text-white hover:bg-emerald-500',
}

const buttonSizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-[15px]',
}

export function buttonStyles(variant = 'primary', size = 'md', extra = '') {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition duration-150 disabled:cursor-not-allowed disabled:opacity-60',
    buttonVariants[variant] || buttonVariants.primary,
    buttonSizes[size] || buttonSizes.md,
    extra,
  )
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  type = 'button',
  loading = false,
  ...rest
}) {
  return (
    <button
      type={type}
      className={buttonStyles(variant, size, className)}
      disabled={rest.disabled || loading}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}

export function ButtonLink({ to, variant = 'primary', size = 'md', className, children, ...rest }) {
  return (
    <Link to={to} className={buttonStyles(variant, size, className)} {...rest}>
      {children}
    </Link>
  )
}

/* -------------------------------------------------------------------- card */

export function Card({ tone = 'light', className, children, as: Tag = 'div', ...rest }) {
  return (
    <Tag
      className={cn(tone === 'dark' ? 'card-dark' : 'card-light', className)}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/* ------------------------------------------------------------------ badges */

const badgeTones = {
  cyan: 'border-accent-400/40 bg-accent-500/10 text-accent-700',
  cyanDark: 'border-accent-400/30 bg-accent-400/10 text-accent-300',
  gold: 'border-gold/40 bg-gold/10 text-gold-600',
  goldDark: 'border-gold/40 bg-gold/10 text-gold-300',
  slate: 'border-slate-200 bg-slate-100 text-slate-600',
  slateDark: 'border-slate-600/60 bg-white/5 text-slate-300',
  green: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-700',
  rose: 'border-rose-200 bg-rose-50 text-rose-700',
}

export function Badge({ tone = 'slate', className, children }) {
  return (
    <span className={cn('chip', badgeTones[tone] || badgeTones.slate, className)}>{children}</span>
  )
}

/* ------------------------------------------------------------------ fields */

export function Field({ label, hint, error, htmlFor, required, className, children, tone = 'light' }) {
  return (
    <div className={className}>
      {label && (
        <label className={tone === 'dark' ? 'label-dark' : 'label'} htmlFor={htmlFor}>
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      {children}
      {hint && !error && (
        <p className={cn('mt-1.5 text-xs', tone === 'dark' ? 'text-slate-400' : 'text-slate-500')}>
          {hint}
        </p>
      )}
      {error && <p className="mt-1.5 text-xs font-medium text-rose-500">{error}</p>}
    </div>
  )
}

export function Input({ className, tone = 'light', ...rest }) {
  return <input className={cn(tone === 'dark' ? 'field-dark' : 'field', className)} {...rest} />
}

export function Textarea({ className, tone = 'light', rows = 4, ...rest }) {
  return (
    <textarea
      rows={rows}
      className={cn(tone === 'dark' ? 'field-dark' : 'field', 'resize-y', className)}
      {...rest}
    />
  )
}

export function Select({ className, tone = 'light', children, ...rest }) {
  return (
    <select className={cn(tone === 'dark' ? 'field-dark' : 'field', 'pr-8', className)} {...rest}>
      {children}
    </select>
  )
}

export function Checkbox({ label, description, className, tone = 'light', ...rest }) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition',
        tone === 'dark'
          ? 'border-slate-700/60 bg-navy-900/40 hover:border-accent-400/50'
          : 'border-slate-200 bg-white hover:border-accent-300',
        className,
      )}
    >
      <input
        type="checkbox"
        className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-400 text-accent-500 accent-accent-500"
        {...rest}
      />
      <span>
        <span className={cn('block text-sm font-medium', tone === 'dark' ? 'text-slate-100' : 'text-ink')}>
          {label}
        </span>
        {description && (
          <span className={cn('mt-0.5 block text-xs', tone === 'dark' ? 'text-slate-400' : 'text-slate-500')}>
            {description}
          </span>
        )}
      </span>
    </label>
  )
}

/* ------------------------------------------------------------------- alerts */

export function Alert({ tone = 'info', title, children, className }) {
  const tones = {
    info: 'border-accent-200 bg-accent-50 text-navy-800',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    error: 'border-rose-200 bg-rose-50 text-rose-900',
    warning: 'border-amber-200 bg-amber-50 text-amber-900',
    dark: 'border-slate-700/60 bg-navy-900/60 text-slate-200',
  }
  const Icon = tone === 'error' || tone === 'warning' ? AlertTriangle : CheckCircle2
  return (
    <div className={cn('flex gap-3 rounded-xl border p-3.5 text-sm', tones[tone], className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? 'mt-0.5' : ''}>{children}</div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------- misc */

export function Spinner({ className }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-sm text-slate-500', className)}>
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading…
    </span>
  )
}

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center">
      {Icon && <Icon className="mb-3 h-8 w-8 text-slate-400" aria-hidden="true" />}
      <p className="font-semibold text-ink">{title}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-slate-500">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Stat({ label, value, icon: Icon, tone = 'light' }) {
  return (
    <div
      className={cn(
        'rounded-xl border p-4',
        tone === 'dark' ? 'border-slate-700/60 bg-navy-900/60' : 'border-slate-200 bg-white',
      )}
    >
      <div className="flex items-center gap-2">
        {Icon && (
          <Icon
            className={cn('h-4 w-4', tone === 'dark' ? 'text-accent-400' : 'text-accent-600')}
            aria-hidden="true"
          />
        )}
        <span
          className={cn(
            'text-[11px] font-semibold uppercase tracking-wider',
            tone === 'dark' ? 'text-slate-400' : 'text-slate-500',
          )}
        >
          {label}
        </span>
      </div>
      <p
        className={cn(
          'mt-2 font-display text-2xl font-bold',
          tone === 'dark' ? 'text-white' : 'text-navy-900',
        )}
      >
        {value}
      </p>
    </div>
  )
}

export function SectionTitle({ eyebrow, title, subtitle, tone = 'light', center = false, className }) {
  return (
    <div className={cn(center && 'mx-auto max-w-2xl text-center', className)}>
      {eyebrow && (
        <p
          className={cn(
            'text-xs font-bold uppercase tracking-[0.18em]',
            tone === 'dark' ? 'text-accent-400' : 'text-accent-600',
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          'mt-2 text-2xl sm:text-3xl',
          tone === 'dark' ? 'text-white' : 'text-navy-900',
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            'mt-3 text-[15px] leading-7',
            tone === 'dark' ? 'text-slate-300' : 'text-slate-600',
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  )
}

export function PageHero({ eyebrow, title, subtitle, children, className }) {
  return (
    <section className={cn('relative overflow-hidden bg-navy-900 hero-glow', className)}>
      <div className="absolute inset-0 hero-grid" aria-hidden="true" />
      <div
        className="orb -left-24 top-0 h-64 w-64 bg-accent-500/25"
        aria-hidden="true"
      />
      <div
        className="orb -right-16 bottom-0 h-72 w-72 bg-gold/10"
        aria-hidden="true"
      />
      <div className="page-shell relative py-14 sm:py-20">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent-400">{eyebrow}</p>
        )}
        <h1 className="mt-3 max-w-3xl text-3xl leading-tight text-white sm:text-[42px]">{title}</h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-[15px] leading-7 text-slate-300 sm:text-base">{subtitle}</p>
        )}
        {children && <div className="mt-7">{children}</div>}
      </div>
    </section>
  )
}

export function Modal({ open, onClose, title, description, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open) return null

  const sizes = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy-950/70 p-4 backdrop-blur-sm sm:items-center">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 h-full w-full cursor-default"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'relative my-6 flex max-h-[calc(100dvh-2rem)] w-full animate-fade-up flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl',
          sizes[size],
        )}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg text-navy-900">{title}</h2>
            {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-ink"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && (
          <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-200 px-5 py-4 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

export function Tabs({ items, value, onChange, tone = 'dark' }) {
  return (
    <div
      className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible"
      role="tablist"
    >
      {items.map((item) => {
        const active = item.value === value
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              'inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition',
              active
                ? 'bg-accent-500 text-navy-950'
                : tone === 'dark'
                  ? 'text-slate-300 hover:bg-white/5 hover:text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-ink',
            )}
          >
            {item.icon && <item.icon className="h-4 w-4" aria-hidden="true" />}
            {item.label}
            {item.count !== undefined && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                  active ? 'bg-navy-950/15 text-navy-950' : 'bg-white/10 text-current',
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function TextLink({ to, children, className }) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex items-center gap-1 text-sm font-semibold text-accent-700 hover:text-accent-600',
        className,
      )}
    >
      {children}
      <ChevronRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  )
}

export function Bullet({ children, tone = 'light' }) {
  return (
    <li className="flex gap-2.5">
      <span
        className={cn(
          'mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full',
          tone === 'dark' ? 'bg-accent-400' : 'bg-accent-500',
        )}
        aria-hidden="true"
      />
      <span className={cn('text-[15px] leading-7', tone === 'dark' ? 'text-slate-300' : 'text-slate-600')}>
        {children}
      </span>
    </li>
  )
}
