import { useState, type Dispatch } from 'react'
import { CATALOGUE, DATES, inr, member, perPerson, villaInfo, type GroupList } from './data'
import { dateOf, fits, groupPick, isSoldOut, tally, villaTotal, type Action, type State } from './state'
import { Avatar, AvatarStack, Button, Sheet } from './ui'

type Props = { s: State; d: Dispatch<Action> }

export function Sheets({ s, d }: Props) {
  const sh = s.sheet
  if (!sh) return null
  const close = () => d({ type: 'sheet', sheet: null })
  const listId = s.screen.name === 'list' || s.screen.name === 'chat' ? s.screen.listId : s.screen.name === 'villa' ? s.screen.listId : undefined
  const list = s.lists.find((l) => l.id === listId) ?? s.lists[0]
  switch (sh.type) {
    case 'save': return <SaveSheet s={s} d={d} villaId={sh.villaId} close={close} />
    case 'create': return <CreateSheet d={d} villaId={sh.villaId} close={close} />
    case 'join': return <JoinSheet s={s} d={d} list={list} close={close} />
    case 'signin': return <SignInSheet d={d} close={close} />
    case 'book': return <BookSheet s={s} d={d} list={list} villaId={sh.villaId} close={close} />
    case 'notes': return <NotesSheet s={s} list={list} villaId={sh.villaId} close={close} />
    case 'add': return <AddSheet s={s} d={d} list={list} close={close} />
    case 'edit': return <EditSheet d={d} list={list} close={close} />
  }
}

type C = { close: () => void }

function Field({ label, children, focus }: { label: string; children: React.ReactNode; focus?: boolean }) {
  return (
    <label className={`block rounded border px-3 pt-2 pb-2.5 ${focus ? 'border-primary' : 'border-ink'}`}>
      <span className="block font-ui font-light text-xs text-ink3">{label}</span>
      {children}
    </label>
  )
}

function Stepper({ value, onChange, min = 1, max = 20 }: { value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  return (
    <span className="flex items-center gap-3.5 mt-0.5">
      <button type="button" aria-label="Fewer guests" onClick={() => onChange(Math.max(min, value - 1))} className="text-primary text-lg leading-none w-5">–</button>
      <span className="font-num font-semibold text-[15px] text-ink w-5 text-center" aria-live="polite">{value}</span>
      <button type="button" aria-label="More guests" onClick={() => onChange(Math.min(max, value + 1))} className="text-primary text-lg leading-none w-5">+</button>
    </span>
  )
}

/* ---------- Save to a list ---------- */
function SaveSheet({ s, d, villaId, close }: Props & C & { villaId: string }) {
  const lists = s.lists.filter((l) => l.members.includes(s.viewer) && !l.booked)
  const [sel, setSel] = useState<string>(lists[0]?.id ?? 'mine')
  const v = villaInfo(villaId)
  const chosen = lists.find((l) => l.id === sel)
  const tot = villaTotal(villaId)
  return (
    <Sheet title="Save to a list" onClose={close}>
      <div className="space-y-2.5" role="radiogroup" aria-label="Choose a list">
        <Option selected={sel === 'mine'} onClick={() => setSel('mine')} title="My wishlist" sub="Just for you · 6 villas"
          lead={<img src="/img/bohemian.jpg" alt="" className="w-11 h-11 rounded object-cover" />} />
        {lists.map((l) => (
          <Option key={l.id} selected={sel === l.id} onClick={() => setSel(l.id)} title={l.name} sub={`Group · ${l.guests} guests · ${dateOf(l).short} · ${l.villas.length} villas`}
            lead={<AvatarStack ids={l.members} size={22} max={2} />} />
        ))}
        <button onClick={() => d({ type: 'sheet', sheet: { type: 'create', villaId } })} className="w-full flex items-center gap-3 rounded-md border border-line p-3 text-left hover:border-ink3">
          <span className="w-11 h-11 rounded-full border border-dashed border-primary grid place-items-center text-primary text-xl">+</span>
          <span className="font-ui">
            <span className="block text-sm text-ink">Start a group list</span>
            <span className="block text-xs font-light text-ink2">Plan with friends: one set of dates, live prices, everyone picks</span>
          </span>
        </button>
      </div>
      {chosen && (
        <div className="mt-3 rounded bg-amber-bg px-3 py-2.5 font-ui font-light text-xs text-ink2">
          {fits(chosen, villaId)
            ? `In this list, ${v.name} is priced for ${dateOf(chosen).short}, ${chosen.guests} guests: ${inr(tot)} (≈ ${inr(perPerson(tot, chosen.guests))} each).`
            : `${v.name} fits ${v.maxGuests}; your group is ${chosen.guests}. You can save it, but it can’t be the group’s pick.`}
        </div>
      )}
      <Button className="w-full mt-4" onClick={() => sel === 'mine' ? (d({ type: 'toast', text: 'Saved to My wishlist' }), close()) : d({ type: 'save', listId: sel, villaId })}>
        {sel === 'mine' ? 'Save to My wishlist' : `Save to ${chosen?.name.replace(/ \p{Extended_Pictographic}/u, '')}`}
      </Button>
    </Sheet>
  )
}

function Option({ selected, onClick, title, sub, lead }: { selected: boolean; onClick: () => void; title: string; sub: string; lead: React.ReactNode }) {
  return (
    <button role="radio" aria-checked={selected} onClick={onClick}
      className={`w-full flex items-center gap-3 rounded-md border p-3 text-left transition ${selected ? 'border-chip bg-cream' : 'border-line bg-white hover:border-ink3'}`}>
      <span className="w-11 shrink-0 grid place-items-center">{lead}</span>
      <span className="flex-1 font-ui min-w-0">
        <span className={`block text-sm ${selected ? 'text-brown' : 'text-ink'}`}>{title}</span>
        <span className="block text-xs font-light text-ink2">{sub}</span>
      </span>
      <span className={`w-[18px] h-[18px] rounded-full border-[1.5px] grid place-items-center ${selected ? 'border-primary' : 'border-ink3'}`}>{selected && <span className="w-2.5 h-2.5 rounded-full bg-primary" />}</span>
    </button>
  )
}

/* ---------- Start a group list ---------- */
function CreateSheet({ d, villaId, close }: { d: Dispatch<Action>; villaId?: string } & C) {
  const [name, setName] = useState('')
  const [dateId, setDateId] = useState(DATES[0].id)
  const [guests, setGuests] = useState(6)
  return (
    <Sheet title="Start a group list" onClose={close}>
      <form className="space-y-3.5" onSubmit={(e) => { e.preventDefault(); d({ type: 'create', name: name.trim(), dateId, guests, villaId }) }}>
        <p className="font-ui font-light text-[13px] text-ink2">{villaId ? `${villaInfo(villaId).name} will be the first villa. Friends can add more.` : 'Add villas after, or let friends add them.'}</p>
        <Field label="List name" focus>
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Goa-not-Goa weekend" className="w-full bg-transparent outline-none font-ui text-[15px] text-ink placeholder:text-ink3 placeholder:font-light" />
        </Field>
        <div className="flex gap-3">
          <Field label="Dates">
            <select value={dateId} onChange={(e) => setDateId(e.target.value)} className="w-full bg-transparent outline-none font-ui text-[15px] text-ink -ml-1">
              {DATES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
            </select>
          </Field>
          <Field label="Guests"><Stepper value={guests} onChange={setGuests} /></Field>
        </div>
        <div className="rounded bg-amber-bg px-3 py-2.5 font-ui font-light text-xs text-ink2">Everyone sees live prices for these dates and {guests} guests, so villas compare fairly. Only you can change them later.</div>
        <Button type="submit" className="w-full">Create group list</Button>
      </form>
    </Sheet>
  )
}

/* ---------- Friend joins from the link ---------- */
function JoinSheet({ s, d, list, close }: Props & C & { list: GroupList }) {
  const [name, setName] = useState(member(s.viewer).name)
  return (
    <Sheet title={`Join ${list.name}`} onClose={close}>
      <form className="space-y-3.5" onSubmit={(e) => { e.preventDefault(); d({ type: 'join' }) }}>
        <p className="font-ui font-light text-sm text-ink2">{member(list.organiser).name} wants your pick on {list.villas.length} villas for {dateOf(list).label}, {list.guests} guests.</p>
        <Field label="What should we call you?" focus>
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-transparent outline-none font-ui text-base text-ink" />
        </Field>
        <p className="font-ui font-light text-xs text-ink3">Friends see this name next to your picks and notes.</p>
        <div className="rounded bg-green-bg px-3 py-2.5 font-ui font-light text-xs text-green">✓ No app or sign-in needed to pick. You’ll only need an account if you book.</div>
        <Button type="submit" className="w-full" disabled={!name.trim()}>Start picking</Button>
      </form>
    </Sheet>
  )
}

/* ---------- Sign in (only when booking) ---------- */
function SignInSheet({ d, close }: { d: Dispatch<Action> } & C) {
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('98450 12345')
  return (
    <Sheet title="Sign in to book" onClose={close}>
      <p className="font-ui font-light text-[13px] text-ink2 mb-3.5">Picking never needed an account; paying does. Uses the same phone sign-in as today.</p>
      {step === 'phone' ? (
        <div className="space-y-3.5">
          <Field label="Mobile number" focus>
            <span className="flex gap-2 font-ui text-base text-ink"><span className="text-ink3">+91</span>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" className="flex-1 bg-transparent outline-none" /></span>
          </Field>
          <Button className="w-full" onClick={() => setStep('otp')}>Request OTP</Button>
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="font-ui font-light text-xs text-ink2">Code sent to +91 {phone}</div>
          <div className="flex gap-2">{'4821'.split('').map((n, i) => <span key={i} className="w-12 h-12 rounded border border-ink grid place-items-center font-num text-lg text-ink">{n}</span>)}</div>
          <Button className="w-full" onClick={() => d({ type: 'signIn' })}>Verify & continue</Button>
        </div>
      )}
    </Sheet>
  )
}

/* ---------- Book for the group ---------- */
function BookSheet({ s, d, list, villaId, close }: Props & C & { list: GroupList; villaId: string }) {
  const v = villaInfo(villaId)
  const lv = list.villas.find((x) => x.villaId === villaId)!
  const t = tally(lv, list)
  const tot = villaTotal(villaId)
  const pick = groupPick(list, s.soldOut)
  const [paying, setPaying] = useState(false)
  const gone = isSoldOut(s.soldOut, villaId, list.dateId)
  const changed = tot !== lv.savedTotal
  return (
    <Sheet title="Book for the group" onClose={close}>
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <img src={v.img} alt="" className="w-16 h-16 rounded object-cover" style={{ objectPosition: v.imgPos }} />
          <div className="font-ui">
            <div className="font-serif text-lg text-brown">{v.name}</div>
            <div className="text-xs font-light text-ink2">{v.area} · {dateOf(list).label}</div>
            <div className="text-xs font-light text-ink2">{list.guests} guests · {v.bedrooms} bedrooms</div>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded bg-cream px-3 py-2.5">
          <AvatarStack ids={t.ins} />
          <div className="font-ui">
            <div className="text-[13px] text-brown">{t.ins.length} of {list.members.length} are in</div>
            <div className="text-[11px] font-light text-ink2">{t.outs.length ? `${t.outs.map((m) => member(m).name).join(', ')} picked Not for me` : 'Nobody said no'}</div>
          </div>
        </div>
        {pick?.villaId !== villaId && (
          <div className="rounded bg-amber-bg px-3 py-2.5 font-ui font-light text-xs text-amber">Heads up: this isn’t the group’s pick. Only {t.ins.length} of {list.members.length} picked it.</div>
        )}
        <div className="space-y-2 font-ui">
          <Row l={`${inr(v.nightly)} × 2 nights`} r={inr(tot)} />
          <Row l={`${list.guests} guests (within villa limit)`} r="No extra charge" />
          <div className="border-t border-line" />
          <Row l="Total you pay" r={inr(tot)} big />
          <Row l="Works out to, per person" r={`≈ ${inr(perPerson(tot, list.guests))}`} brown />
        </div>
        {gone ? (
          <div className="rounded bg-red-bg px-3 py-2.5 font-ui font-light text-xs text-red">This villa just sold out for your dates. You haven’t been charged.</div>
        ) : (
          <div className={`rounded px-3 py-2.5 font-ui font-light text-xs ${changed ? 'bg-amber-bg text-amber' : 'bg-green-bg text-green'}`}>
            {changed ? `Price changed since it was saved (${tot > lv.savedTotal ? '+' : '−'}${inr(Math.abs(tot - lv.savedTotal))}). The total above is today’s price.` : '✓ Price checked just now. Same as what the group saw.'}
          </div>
        )}
        <p className="font-ui font-light text-xs text-ink3 leading-relaxed">You’ll pay the full amount. Split it with friends outside the app; we’ll share the per-person amount on WhatsApp.</p>
        <Button className="w-full" disabled={paying || gone} onClick={() => { setPaying(true); setTimeout(() => d({ type: 'book', listId: list.id, villaId }), 1100) }}>
          {paying ? 'Processing payment…' : `Continue to pay ${inr(tot)}`}
        </Button>
      </div>
    </Sheet>
  )
}

function Row({ l, r, big, brown }: { l: string; r: string; big?: boolean; brown?: boolean }) {
  return (
    <div className="flex items-center">
      <span className={`flex-1 ${big ? 'text-sm text-ink' : 'text-[13px] font-light text-ink2'}`}>{l}</span>
      <span className={`font-num ${big ? 'font-bold text-lg text-ink' : brown ? 'text-sm text-brown' : 'text-sm text-ink'}`}>{r}</span>
    </div>
  )
}

/* ---------- All notes on a villa ---------- */
function NotesSheet({ s, list, villaId, close }: { s: State; list: GroupList; villaId: string } & C) {
  const lv = list.villas.find((x) => x.villaId === villaId)!
  return (
    <Sheet title={`Notes · ${villaInfo(villaId).name}`} onClose={close}>
      <ul className="space-y-3">
        {lv.notes.map((n) => (
          <li key={n.id} className="flex gap-2.5">
            <Avatar id={n.by} size={28} />
            <div className="font-ui">
              <div className="text-xs text-ink2">{n.by === s.viewer ? 'You' : member(n.by).name} · <span className={n.pick === 'in' ? 'text-brown' : 'text-ink3'}>{n.pick === 'in' ? 'Count me in' : 'Not for me'}</span></div>
              <div className="text-sm font-light text-ink">“{n.text}”</div>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 font-ui font-light text-[11px] text-ink3">Notes stay with the villa, so the reasons don’t get lost in the chat.</p>
    </Sheet>
  )
}

/* ---------- Add a villa ---------- */
function AddSheet({ s, d, list, close }: Props & C & { list: GroupList }) {
  const options = CATALOGUE.filter((v) => !list.villas.some((x) => x.villaId === v.id))
  return (
    <Sheet title="Add a villa" onClose={close}>
      <p className="font-ui font-light text-[13px] text-ink2 mb-3">Priced for {dateOf(list).short}, {list.guests} guests. You’ll be marked as “Count me in”.</p>
      <div className="space-y-2.5">
        {options.length === 0 && <p className="font-ui font-light text-sm text-ink2">Every villa in this demo is already in the list.</p>}
        {options.map((v) => {
          const tot = villaTotal(v.id)
          const ok = fits(list, v.id) && !isSoldOut(s.soldOut, v.id, list.dateId)
          return (
            <div key={v.id} className="flex items-center gap-3 rounded border border-line p-2.5">
              <img src={v.img} alt="" className="w-14 h-14 rounded object-cover" style={{ objectPosition: v.imgPos }} />
              <div className="flex-1 font-ui min-w-0">
                <div className="font-serif text-[15px] text-brown">{v.name}</div>
                <div className="text-[11px] font-light text-ink2">{v.area} · up to {v.maxGuests}</div>
                <div className="font-num text-xs text-ink">{inr(tot)} · ≈ {inr(perPerson(tot, list.guests))} pp</div>
                {!ok && <div className="text-[11px] font-light text-red">{fits(list, v.id) ? 'Sold out for your dates' : `Fits ${v.maxGuests}, you’re ${list.guests}`}</div>}
              </div>
              <Button variant="outline" onClick={() => d({ type: 'addVilla', listId: list.id, villaId: v.id })}>+ Add</Button>
            </div>
          )
        })}
      </div>
    </Sheet>
  )
}

/* ---------- Organiser edits dates / guests ---------- */
function EditSheet({ d, list, close }: { d: Dispatch<Action>; list: GroupList } & C) {
  const [dateId, setDateId] = useState(list.dateId)
  const [guests, setGuests] = useState(list.guests)
  const tooSmall = list.villas.filter((v) => villaInfo(v.villaId).maxGuests < guests).map((v) => villaInfo(v.villaId).name)
  return (
    <Sheet title="Dates & group size" onClose={close}>
      <div className="space-y-3.5">
        <div className="space-y-2" role="radiogroup" aria-label="Dates">
          {DATES.map((x) => (
            <Option key={x.id} selected={dateId === x.id} onClick={() => setDateId(x.id)} title={x.label} sub="2 nights" lead={<span className="font-num text-sm text-ink2">{x.short.split('–')[0]}</span>} />
          ))}
        </div>
        <Field label="Guests"><Stepper value={guests} onChange={setGuests} /></Field>
        {tooSmall.length > 0 && <div className="rounded bg-amber-bg px-3 py-2.5 font-ui font-light text-xs text-amber">Too small for {guests}: {tooSmall.join(', ')}. They’ll stay in the list but can’t be the group’s pick.</div>}
        <div className="rounded bg-cream px-3 py-2.5 font-ui font-light text-xs text-ink2">Every villa re-prices for everyone, and the group is notified.</div>
        <Button className="w-full" onClick={() => d({ type: 'edit', listId: list.id, dateId, guests })}>Update for everyone</Button>
      </div>
    </Sheet>
  )
}

