import { useEffect, type ReactNode } from 'react'
import { member, type MemberId } from './data'

/* ---------- icons (outline, 1.5px, matching the app's line icons) ---------- */

type IconProps = { className?: string }
const svg = (path: ReactNode, vb = '0 0 24 24') => ({ className = 'w-5 h-5' }: IconProps) => (
  <svg viewBox={vb} className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{path}</svg>
)
export const IconClose = svg(<path d="M6 6l12 12M18 6L6 18" />)
export const IconBack = svg(<path d="M15 5l-7 7 7 7" />)
export const IconChevron = svg(<path d="M9 5l7 7-7 7" />)
export const IconMenu = svg(<path d="M4 7h16M4 12h16M4 17h16" />)
export const IconHeart = svg(<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />)
export const IconShare = svg(<><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="M8.3 10.8l7.4-4.3M8.3 13.2l7.4 4.3" /></>)
export const IconCalendar = svg(<><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /><path d="M14 17l1.5-1.5 2 2" /></>)
export const IconChat = svg(<><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1z" /><path d="M9 10.5c.5 2 2 3.5 4.5 4.5l1.2-1.2 1.8.8" /></>)
export const IconPlus = svg(<path d="M12 5v14M5 12h14" />)
export const IconSearch = svg(<><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></>)
export const IconOffer = svg(<><path d="M3 12V4h8l9 9-8 8z" /><circle cx="7.5" cy="8.5" r="1.3" /></>)
export const IconBookings = svg(<><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h8M8 17h5" /></>)
export const IconProfile = svg(<><circle cx="12" cy="9" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>)
export const IconSad = svg(<><circle cx="12" cy="12" r="8" /><path d="M9 10h.01M15 10h.01M9 16a4 4 0 0 1 6 0" /></>)
export const IconStar = ({ className = 'w-3 h-3' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.4 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z" /></svg>
)
export const IconTrash = svg(<><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" /></>)

/* ---------- atoms ---------- */

export function Avatar({ id, size = 24, ring = true }: { id: MemberId; size?: number; ring?: boolean }) {
  const m = member(id)
  return (
    <span
      title={m.name}
      className={`inline-flex items-center justify-center rounded-full text-white font-ui font-medium shrink-0 ${ring ? 'ring-[1.5px] ring-white' : ''}`}
      style={{ width: size, height: size, background: m.color, fontSize: size * 0.44 }}
    >
      {m.name[0]}
    </span>
  )
}

export function AvatarStack({ ids, size = 24, max = 5 }: { ids: MemberId[]; size?: number; max?: number }) {
  const shown = ids.slice(0, max)
  const more = ids.length - shown.length
  return (
    <span className="inline-flex items-center" aria-label={ids.map((i) => member(i).name).join(', ')}>
      {shown.map((id, i) => (
        <span key={id} style={{ marginLeft: i ? -size * 0.25 : 0, zIndex: 10 - i }} className="relative"><Avatar id={id} size={size} /></span>
      ))}
      {more > 0 && (
        <span className="relative inline-flex items-center justify-center rounded-full bg-stone text-ink2 ring-[1.5px] ring-white font-ui font-medium" style={{ width: size, height: size, marginLeft: -size * 0.25, fontSize: size * 0.4 }}>+{more}</span>
      )}
    </span>
  )
}

export function Button({ children, onClick, variant = 'primary', className = '', disabled, type = 'button' }: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'outline' | 'ghost'; className?: string; disabled?: boolean; type?: 'button' | 'submit'
}) {
  const base = 'inline-flex items-center justify-center gap-1.5 rounded-[2px] font-ui font-light transition active:scale-[.98] disabled:opacity-50 disabled:active:scale-100'
  const v = {
    primary: 'bg-primary text-white hover:bg-primary-dark px-4 py-2.5 text-base',
    outline: 'border border-primary text-primary bg-white hover:bg-cream px-3 py-1.5 text-sm',
    ghost: 'text-primary hover:underline text-sm',
  }[variant]
  return <button type={type} disabled={disabled} onClick={onClick} className={`${base} ${v} ${className}`}>{children}</button>
}

export function Chip({ children, active }: { children: ReactNode; active?: boolean }) {
  return (
    <span className={`inline-flex items-center rounded-md border px-2.5 py-[3px] text-xs font-ui font-light whitespace-nowrap ${active ? 'border-chip bg-cream text-brown' : 'border-line bg-white text-ink'}`}>{children}</span>
  )
}

export function PickOption({ label, selected, onSelect, disabled }: { label: string; selected: boolean; onSelect: () => void; disabled?: boolean }) {
  return (
    <button
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={`flex-1 flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-ui transition disabled:opacity-50 ${selected ? 'border-chip bg-cream text-brown font-normal' : 'border-line bg-white text-ink font-light hover:border-ink3'}`}
    >
      <span className={`w-4 h-4 rounded-full border-[1.5px] grid place-items-center bg-white shrink-0 ${selected ? 'border-primary' : 'border-ink3'}`}>
        {selected && <span className="w-2 h-2 rounded-full bg-primary" />}
      </span>
      {label}
    </button>
  )
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" className="absolute inset-0 bg-black/25 animate-fade" onClick={onClose} />
      <div className="relative bg-white rounded-t-xl px-6 pt-3 pb-6 max-h-[88%] overflow-y-auto animate-up">
        <div className="mx-auto w-9 h-1 rounded-full bg-line mb-3" />
        <div className="flex items-center mb-4">
          <h2 className="flex-1 font-ui font-semibold text-xl text-ink">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-ink2 p-1 -m-1"><IconClose /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Toast({ text, onDone }: { text: string; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2600)
    return () => clearTimeout(t)
  }, [text, onDone])
  return (
    <div role="status" className="absolute left-4 right-4 bottom-28 z-50 flex justify-center pointer-events-none">
      <div className="bg-ink text-white text-sm font-ui font-light rounded-md px-4 py-2.5 shadow-lg animate-up">{text}</div>
    </div>
  )
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-1.5" aria-label="Spacez">
      <img src="/img/logo.png" alt="" width={114} height={20} className="w-[114px] h-5" />
    </span>
  )
}

export function TopBar({ right }: { right?: ReactNode }) {
  return (
    <div className="h-14 shrink-0 flex items-center justify-between px-6 border-b border-line bg-white">
      <Logo />
      {right ?? <IconMenu className="w-6 h-6 text-brown" />}
    </div>
  )
}
