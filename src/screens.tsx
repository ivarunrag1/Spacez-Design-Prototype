import { useState, type Dispatch } from 'react'
import {
  ALTERNATIVES, CATALOGUE, DATES, inr, member, perPerson, villaInfo,
  type GroupList, type ListVilla, type MemberId,
} from './data'
import {
  dateOf, fits, groupPick, isSoldOut, pickedMembers, tally, villaTotal,
  type Action, type State,
} from './state'
import {
  Avatar, AvatarStack, Button, Chip, IconBack, IconBookings, IconCalendar, IconChat, IconChevron,
  IconHeart, IconOffer, IconPlus, IconProfile, IconSad, IconSearch, IconShare, IconStar, IconTrash,
  PickOption, TopBar,
} from './ui'

type Props = { s: State; d: Dispatch<Action> }

const names = (ids: MemberId[]) =>
  ids.length <= 2 ? ids.map((i) => member(i).name).join(', ') : `${member(ids[0]).name} +${ids.length - 1}`

/* =================================================================== */
/* Wishlist tab                                                         */
/* =================================================================== */

export function WishlistScreen({ s, d }: Props) {
  const mine = s.lists.filter((l) => l.members.includes(s.viewer) && (s.viewer === 'V' || s.joined[s.viewer]))
  return (
    <div className="flex flex-col h-full">
      <TopBar />
      <div className="flex-1 overflow-y-auto pb-6">
        <h1 className="px-6 pt-7 font-ui font-semibold text-xl text-ink">Wishlist</h1>

        <section className="px-6 pt-4">
          <h2 className="font-ui text-sm text-ink mb-2.5">Group lists</h2>
          <div className="space-y-2.5">
            {mine.map((l) => {
              const yet = l.members.length - pickedMembers(l).length
              const gone = l.villas.some((v) => isSoldOut(s.soldOut, v.villaId, l.dateId))
              const status = l.booked
                ? { t: 'Booked ✓', c: 'bg-green-bg text-green' }
                : gone && !groupPick(l, s.soldOut)
                  ? { t: 'Pick sold out · pick again', c: 'bg-red-bg text-red' }
                  : l.members.length === 1
                    ? { t: 'Invite friends', c: 'bg-amber-bg text-amber' }
                    : yet > 0
                      ? { t: `${yet} yet to pick`, c: 'bg-amber-bg text-amber' }
                      : { t: 'Everyone’s picked', c: 'bg-green-bg text-green' }
              return (
                <button key={l.id} onClick={() => d({ type: 'go', screen: { name: 'list', listId: l.id } })}
                  className="w-full flex items-center gap-3 p-3 rounded-md border border-chip bg-cream text-left hover:bg-[#fbf3ee] transition">
                  <AvatarStack ids={l.members} size={22} max={3} />
                  <span className="flex-1 min-w-0">
                    <span className="block font-ui text-sm text-brown truncate">{l.name}</span>
                    <span className="block font-ui font-light text-xs text-ink2">{l.guests} guests · {dateOf(l).short} · {l.villas.length} villas</span>
                    <span className={`inline-block mt-1 rounded-md px-2 py-px text-[11px] font-ui font-light ${status.c}`}>{status.t}</span>
                  </span>
                  <IconChevron className="w-5 h-5 text-ink3" />
                </button>
              )
            })}
          </div>
          <button onClick={() => d({ type: 'sheet', sheet: { type: 'create' } })} className="mt-3 inline-flex items-center gap-1.5 font-ui text-[13px] text-primary">
            <IconPlus className="w-4 h-4" /> Start a group list
          </button>
        </section>

        <section className="px-6 pt-6">
          <h2 className="font-ui text-sm text-ink mb-2.5">Just for you</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {CATALOGUE.slice(0, 4).map((v) => (
              <button key={v.id} onClick={() => d({ type: 'go', screen: { name: 'villa', villaId: v.id } })}
                className="text-left rounded border border-line overflow-hidden bg-white hover:shadow-sm transition">
                <span className="relative block h-[110px]">
                  <img src={v.img} alt="" className="w-full h-full object-cover" style={{ objectPosition: v.imgPos }} />
                  <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/10 grid place-items-center text-white"><IconHeart className="w-4 h-4" /></span>
                </span>
                <span className="block px-2.5 pt-2 pb-2.5">
                  <span className="block font-ui font-light text-[11px] text-ink3">{v.area}, Bengaluru</span>
                  <span className="block font-serif text-[15px] leading-5 text-brown mt-0.5">{v.name}</span>
                  <span className="block font-ui font-light text-[11px] text-ink2 mt-1">Up to {v.maxGuests} · {v.bedrooms} BR</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
      <BottomNav />
    </div>
  )
}

export function BottomNav() {
  const tabs = [
    { t: 'Explore', i: IconSearch }, { t: 'Offers', i: IconOffer }, { t: 'Bookings', i: IconBookings },
    { t: 'Wishlist', i: IconHeart, active: true }, { t: 'Profile', i: IconProfile },
  ]
  return (
    <nav className="h-[76px] shrink-0 border-t border-line bg-white flex items-start justify-around pt-3.5">
      {tabs.map(({ t, i: I, active }) => (
        <span key={t} className={`flex flex-col items-center gap-0.5 text-[13px] font-ui ${active ? 'text-brown font-medium' : 'text-ink2 font-light'}`}>
          <I className="w-6 h-6" />{t}
        </span>
      ))}
    </nav>
  )
}

/* =================================================================== */
/* Villa page (entry point for saving)                                 */
/* =================================================================== */

export function VillaScreen({ d, villaId }: Props & { villaId: string }) {
  const v = villaInfo(villaId)
  return (
    <div className="flex flex-col h-full">
      <TopBar />
      <div className="flex-1 overflow-y-auto">
        <div className="relative h-[251px]">
          <img src={v.img} alt={v.name} className="w-full h-full object-cover" style={{ objectPosition: v.imgPos }} />
          <button aria-label="Back" onClick={() => d({ type: 'go', screen: { name: 'wishlist' } })} className="absolute top-3 left-3 w-8 h-8 rounded-full bg-black/25 text-white grid place-items-center"><IconBack className="w-4 h-4" /></button>
          <div className="absolute top-3 right-3 flex gap-2">
            <span className="w-8 h-8 rounded-full bg-black/25 text-white grid place-items-center"><IconShare className="w-4 h-4" /></span>
            <button aria-label="Save to a list" onClick={() => d({ type: 'sheet', sheet: { type: 'save', villaId } })} className="w-8 h-8 rounded-full bg-black/25 text-white grid place-items-center hover:bg-black/40"><IconHeart className="w-4 h-4" /></button>
          </div>
          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/90 text-ink text-xs font-ui rounded-full px-3 py-1">Tap ♡ to save to a group list</span>
        </div>
        <div className="px-6 py-4 border-b border-line">
          <div className="flex justify-between font-ui font-light text-xs text-ink2">
            <span>{v.area}, Bengaluru</span>
            <span className="inline-flex items-center gap-1"><IconStar /> {v.rating}</span>
          </div>
          <h1 className="font-serif text-[28px] leading-9 text-brown mt-1">{v.name}</h1>
          <div className="flex gap-2 mt-3 flex-wrap">
            <Chip>Up to {v.maxGuests} guests</Chip><Chip>{v.bedrooms} bedrooms</Chip><Chip active>{v.highlight}</Chip>
          </div>
        </div>
        <div className="px-6 py-4 space-y-3 font-ui font-light text-sm text-ink2 leading-relaxed">
          <p>A {v.bedrooms}-bedroom villa in {v.area} with space for up to {v.maxGuests} guests. Inspected before every check-in, with a villa captain on call 24/7.</p>
          <p className="text-ink3 text-xs">Concept prototype: villa details are abbreviated.</p>
        </div>
      </div>
      <div className="shrink-0 border-t border-line bg-white px-5 py-3.5 flex items-center gap-3">
        <div className="flex-1">
          <div className="font-num font-bold text-lg text-ink">{inr(v.nightly)} <span className="font-ui font-light text-xs text-ink3">per night</span></div>
          <div className="font-ui font-light text-xs text-ink3 underline">Add dates · guests</div>
        </div>
        <Button onClick={() => d({ type: 'sheet', sheet: { type: 'save', villaId } })} variant="outline" className="!py-2.5">♡ Save</Button>
        <Button onClick={() => d({ type: 'toast', text: 'Solo checkout is unchanged. This concept covers group lists' })}>Reserve</Button>
      </div>
    </div>
  )
}

/* =================================================================== */
/* Group list                                                           */
/* =================================================================== */

export function ListScreen({ s, d, list }: Props & { list: GroupList }) {
  const isOrg = list.organiser === s.viewer
  const date = dateOf(list)
  const pick = groupPick(list, s.soldOut)
  const picked = pickedMembers(list)
  const yetIds = list.members.filter((m) => !picked.includes(m))
  const goneVillas = list.villas.filter((v) => isSoldOut(s.soldOut, v.villaId, list.dateId))
  const recovering = !list.booked && goneVillas.length > 0 && !pick
  const canPick = !list.booked && (s.joined[s.viewer] ?? false)

  // Order: booked / group's pick first, then the rest; sold-out villas collapse once a new pick exists.
  const sorted = [...list.villas].sort((a, b) => {
    const rank = (v: ListVilla) =>
      v.villaId === list.booked?.villaId ? 0 : v.villaId === pick?.villaId ? 1 : isSoldOut(s.soldOut, v.villaId, list.dateId) ? (recovering ? 0.5 : 9) : 2
    return rank(a) - rank(b)
  })

  return (
    <div className="flex flex-col h-full">
      <TopBar />
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="px-6 pt-4 pb-4 space-y-3">
          {isOrg ? (
            <button onClick={() => d({ type: 'go', screen: { name: 'wishlist' } })} className="inline-flex items-center gap-1 font-ui font-light text-sm text-ink2"><IconBack className="w-4 h-4" /> Wishlist</button>
          ) : (
            <div className="flex items-center gap-2.5 rounded border border-[#F3E1D8] bg-cream px-3 py-2.5">
              <Avatar id={list.organiser} />
              <div className="font-ui">
                <div className="text-xs text-brown">{member(list.organiser).name} invited you to help pick</div>
                <div className="text-[11px] font-light text-ink2">You’re picking as {member(s.viewer).name} · no sign-in needed</div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <h1 className="font-ui font-semibold text-xl text-ink">{list.name}</h1>
            <Chip active>{list.booked ? 'Booked ✓' : 'Group list'}</Chip>
          </div>

          <div className="flex items-center gap-2.5">
            <Chip>{date.label} · 2 nights</Chip>
            <Chip>{list.guests} guests</Chip>
            <span className="flex-1" />
            {isOrg && !list.booked && (
              <button aria-label="Edit dates and guests" onClick={() => d({ type: 'sheet', sheet: { type: 'edit' } })} className="text-ink2 hover:text-primary"><IconCalendar className="w-6 h-6" /></button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <AvatarStack ids={list.members} max={4} />
            <div className="flex-1 min-w-0 font-ui">
              <div className="text-xs text-ink">{picked.length} of {list.members.length} have picked</div>
              {yetIds.length > 0 && !list.booked ? (
                <div className="text-[11px] font-light text-ink3">
                  {yetIds.length > 2 ? `${yetIds.length} yet to pick` : `${names(yetIds)} yet to pick`}
                  {isOrg && list.members.length > 1 && (
                    <> · <button className="text-primary font-normal underline" onClick={() => d({ type: 'toast', text: `Reminder sent to ${names(yetIds)} on WhatsApp` })}>Nudge</button></>
                  )}
                </div>
              ) : (
                <div className="text-[11px] font-light text-ink3">{list.members.length === 1 ? 'Just you so far' : 'Everyone’s picked 🎉'}</div>
              )}
            </div>
            <Button variant="outline" onClick={() => d({ type: 'invite', listId: list.id, reason: 'invite' })}><IconChat className="w-4 h-4" /> Invite</Button>
          </div>

          {list.booked ? (
            <div className="rounded border border-[#DCEFDE] bg-green-bg p-3 font-ui">
              <div className="text-sm text-green">✓ Booked by {member(list.booked.by).name} · {villaInfo(list.booked.villaId).name}</div>
              <div className="text-xs font-light text-ink2 mt-1">{date.label} · {list.guests} guests · Booking ID SPZ-48213. Everyone in this list has been told.</div>
            </div>
          ) : recovering ? (
            <div className="flex gap-2.5 rounded border border-[#F3C9C1] bg-red-bg p-3 font-ui" role="alert">
              <span className="w-5 h-5 rounded-full bg-red text-white text-xs font-semibold grid place-items-center shrink-0">!</span>
              <div>
                <div className="text-[13px] text-red">{villaInfo(goneVillas[0].villaId).name} just sold out for {date.short}</div>
                <div className="text-xs font-light text-ink2 mt-0.5">Everyone’s picks and notes are saved. Below are similar villas still free for your dates.</div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 rounded bg-amber-bg px-2.5 py-2 font-ui font-light text-[11px] text-ink2">
              <span className="w-1.5 h-1.5 rounded-full bg-green" /> Live prices for {date.short} & {list.guests} guests · updated just now
            </div>
          )}
        </div>

        <div className="px-6 space-y-4">
          {list.villas.length === 0 && (
            <div className="rounded border border-line p-5 text-center font-ui">
              <div className="text-sm text-ink">Your list is empty</div>
              <div className="text-xs font-light text-ink2 mt-1">Add a few villas, then invite friends to pick.</div>
            </div>
          )}
          {list.members.length === 1 && list.villas.length > 0 && (
            <div className="rounded border border-chip bg-cream p-4 font-ui">
              <div className="text-sm text-brown">Invite your group to start picking</div>
              <div className="text-xs font-light text-ink2 mt-1">They can pick and add notes from the WhatsApp link, with no app or sign-in.</div>
              <Button className="mt-3 w-full" onClick={() => d({ type: 'invite', listId: list.id, reason: 'invite' })}>Invite friends</Button>
            </div>
          )}

          {sorted.map((lv) => {
            const gone = isSoldOut(s.soldOut, lv.villaId, list.dateId)
            if (gone && !recovering && !list.booked) return <CollapsedSoldOut key={lv.villaId} lv={lv} list={list} />
            return <VillaCard key={lv.villaId} s={s} d={d} list={list} lv={lv} pick={pick} canPick={canPick} isOrg={isOrg} recovering={recovering} />
          })}

          {!list.booked && (
            <button onClick={() => d({ type: 'sheet', sheet: { type: 'add' } })}
              className="w-full rounded border border-dashed border-primary bg-white py-3.5 text-center font-ui hover:bg-cream transition">
              <span className="block text-sm text-primary">+ Add a villa</span>
              <span className="block text-[11px] font-light text-ink3">Anyone in the list can add · priced for {date.short}, {list.guests} guests</span>
            </button>
          )}
        </div>
      </div>
      <StickyBar s={s} d={d} list={list} pick={pick} recovering={recovering} isOrg={isOrg} />
    </div>
  )
}

function CollapsedSoldOut({ lv, list }: { lv: ListVilla; list: GroupList }) {
  const t = tally(lv, list)
  return (
    <div className="flex items-center gap-2.5 rounded border border-line bg-stone p-3 font-ui">
      <div className="flex-1">
        <div className="font-serif text-[15px] text-ink3">{villaInfo(lv.villaId).name}</div>
        <div className="text-xs font-light text-ink3">Sold out for {dateOf(list).short} · {t.ins.length} were in</div>
      </div>
      <span className="text-xs text-primary">Notify if free</span>
    </div>
  )
}

function VillaCard({ s, d, list, lv, pick, canPick, isOrg, recovering }: Props & {
  list: GroupList; lv: ListVilla; pick: ReturnType<typeof groupPick>; canPick: boolean; isOrg: boolean; recovering: boolean
}) {
  const v = villaInfo(lv.villaId)
  const total = villaTotal(lv.villaId)
  const gone = isSoldOut(s.soldOut, lv.villaId, list.dateId)
  const tooSmall = !fits(list, lv.villaId)
  const isPick = pick?.villaId === lv.villaId
  const tied = isPick ? pick!.tiedWith.length > 0 : pick?.tiedWith.includes(lv.villaId)
  const isBooked = list.booked?.villaId === lv.villaId
  const t = tally(lv, list)
  const mine = lv.picks[s.viewer]
  const diff = total - lv.savedTotal
  const canRemove = !list.booked && (lv.addedBy === s.viewer || isOrg)
  const [draft, setDraft] = useState('')
  const [confirmRemove, setConfirmRemove] = useState(false)
  const otherDate = DATES.find((x) => x.id !== list.dateId)!

  const ribbon = isBooked ? { t: 'BOOKED ✓', c: 'bg-green' }
    : gone ? { t: 'SOLD OUT FOR YOUR DATES', c: 'bg-ink3' }
      : tied ? { t: 'TIED FOR TOP', c: 'bg-amber' }
        : isPick ? { t: 'GROUP’S PICK', c: 'bg-teal' } : null

  return (
    <article className="rounded border border-line bg-white overflow-hidden">
      {ribbon && <div className={`${ribbon.c} text-white text-center text-[11px] font-ui tracking-[0.12em] py-1`}>{ribbon.t}</div>}
      <div className="flex gap-3 p-3">
        <button onClick={() => d({ type: 'go', screen: { name: 'villa', villaId: lv.villaId, listId: list.id } })} className="relative w-[104px] h-[112px] rounded overflow-hidden shrink-0" aria-label={`Open ${v.name}`}>
          <img src={v.img} alt="" className={`w-full h-full object-cover ${gone ? 'opacity-55 grayscale-[30%]' : ''}`} style={{ objectPosition: v.imgPos }} />
          {(gone || tooSmall) && (
            <span className="absolute top-1 left-1 inline-flex items-center gap-1 bg-white rounded px-1.5 py-0.5 text-[11px] font-ui font-light text-ink">
              <IconSad className="w-3.5 h-3.5" />{gone ? 'Unavailable' : `${v.maxGuests} guests max`}
            </span>
          )}
        </button>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex justify-between font-ui font-light text-xs text-ink3">
            <span className="truncate">{v.area}, Bengaluru</span>
            <span className="inline-flex items-center gap-0.5 font-num text-ink2"><IconStar /> {v.rating}</span>
          </div>
          <h3 className={`font-serif text-lg leading-6 ${gone || tooSmall ? 'text-ink3' : 'text-brown'}`}>{v.name}</h3>
          <div className="font-ui font-light text-xs text-ink2">Up to {v.maxGuests} guests · {v.bedrooms} bedrooms</div>
          <div className="font-ui font-light text-[11px] text-ink3 flex items-center gap-1.5 flex-wrap">
            Added by {lv.addedBy === s.viewer ? 'you' : member(lv.addedBy).name}
            {canRemove && !confirmRemove && (
              <>· <button aria-label={`Remove ${v.name} from the list`} onClick={() => setConfirmRemove(true)} className="inline-flex items-center gap-0.5 font-normal text-primary underline underline-offset-2 py-1 -my-1">
                <IconTrash className="w-3.5 h-3.5" />Remove</button></>
            )}
            {confirmRemove && (
              <span className="inline-flex items-center gap-2 rounded bg-red-bg px-1.5 py-0.5">
                <span className="text-red">Remove for everyone?</span>
                <button onClick={() => d({ type: 'removeVilla', listId: list.id, villaId: lv.villaId })} className="font-normal text-red underline">Yes</button>
                <button onClick={() => setConfirmRemove(false)} className="font-normal text-ink2 underline">No</button>
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-1">
            <span className={`font-num font-bold text-base ${gone ? 'line-through text-ink3' : tooSmall ? 'text-ink3' : 'text-ink'}`}>{inr(total)}</span>
            <span className="font-ui font-light text-[11px] text-ink3">{gone ? 'was, ' : ''}for 2 nights</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className={`rounded px-1.5 py-0.5 font-num font-semibold text-xs ${gone ? 'bg-stone text-ink3' : 'bg-cream text-brown'}`}>≈ {inr(perPerson(total, list.guests))} / person</span>
            {diff !== 0 && !gone && (
              <span className={`rounded px-1.5 py-0.5 font-num font-semibold text-[11px] ${diff > 0 ? 'bg-red-bg text-red' : 'bg-green-bg text-green'}`}>{diff > 0 ? '↑' : '↓'} {inr(Math.abs(diff))} since saved</span>
            )}
          </div>
        </div>
      </div>

      {lv.villaId === 'waterfall' && list.dateId === 'dec11' && !gone && !list.booked && (
        <div className="bg-amber-bg px-3 py-2 font-ui text-xs text-amber">⏳ Only this weekend left in December for {list.guests} guests</div>
      )}

      {tooSmall ? (
        <div className="bg-stone px-3 py-3 font-ui font-light text-xs text-ink2">Too small for {list.guests} guests, so it can’t be the group’s pick. Change the group size or remove it.</div>
      ) : gone ? (
        <>
          <div className="flex items-center gap-2 px-3 pb-3 opacity-60">
            <AvatarStack ids={t.ins} size={20} />
            <span className="font-ui font-light text-xs text-ink2">{t.ins.length} were in · picks saved</span>
          </div>
          {recovering && <Recovery s={s} d={d} list={list} isOrg={isOrg} otherDate={otherDate.label} otherShort={otherDate.short} />}
        </>
      ) : (
        <>
          <div className="flex items-center gap-2 px-3 pb-3">
            {t.ins.length > 0 && <AvatarStack ids={t.ins} size={20} />}
            <span className="font-ui font-light text-xs text-ink2">
              {t.ins.length} in · {t.outs.length} out · {t.yet === 0 ? 'all picked' : `${t.yet} yet to pick`}
            </span>
          </div>
          <div className="border-t border-line p-3 space-y-2">
            <div className="font-ui font-light text-[11px] text-ink3">{list.booked ? 'Picks closed · booked' : s.joined[s.viewer] ? 'Your pick' : 'Join to pick'}</div>
            <div className="flex gap-2.5" role="radiogroup" aria-label={`Your pick for ${v.name}`}>
              <PickOption label="Count me in 🙌" selected={mine === 'in'} disabled={!canPick} onSelect={() => d({ type: 'pick', listId: list.id, villaId: lv.villaId, pick: 'in' })} />
              <PickOption label="Not for me" selected={mine === 'out'} disabled={!canPick} onSelect={() => d({ type: 'pick', listId: list.id, villaId: lv.villaId, pick: 'out' })} />
            </div>
            {mine && canPick && (
              <form className="space-y-1" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { d({ type: 'note', listId: list.id, villaId: lv.villaId, text: draft.trim() }); setDraft('') } }}>
                <div className="flex items-center gap-2 rounded border border-line focus-within:border-primary px-3 py-2 bg-white">
                  <input value={draft} maxLength={120} onChange={(e) => setDraft(e.target.value)} placeholder={mine === 'in' ? 'Why you’re in (optional)' : 'What puts you off? (optional)'}
                    className="flex-1 min-w-0 bg-transparent outline-none font-ui font-light text-[13px] text-ink placeholder:text-ink3" aria-label="Add a note" />
                  <button type="submit" disabled={!draft.trim()} className="font-ui text-[13px] text-primary disabled:text-ink3">Post</button>
                </div>
                <div className="font-ui font-light text-[11px] text-ink3">Add a note for the group · {draft.length}/120</div>
              </form>
            )}
          </div>
          {lv.notes.length > 0 && (
            <div className="flex gap-2 bg-[#FAFAF9] px-3 pt-2.5 pb-3">
              <Avatar id={lv.notes[0].by} size={20} />
              <div className="font-ui min-w-0">
                <div className="text-[11px] text-ink2">{lv.notes[0].by === s.viewer ? 'You' : member(lv.notes[0].by).name} · {lv.notes[0].pick === 'in' ? 'Count me in' : 'Not for me'}</div>
                <div className="text-xs font-light text-ink">“{lv.notes[0].text}”</div>
                {lv.notes.length > 1 && (
                  <button onClick={() => d({ type: 'sheet', sheet: { type: 'notes', villaId: lv.villaId } })} className="text-[11px] text-primary mt-0.5">+{lv.notes.length - 1} more note{lv.notes.length > 2 ? 's' : ''}</button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </article>
  )
}

function Recovery({ s, d, list, isOrg, otherDate, otherShort }: Props & { list: GroupList; isOrg: boolean; otherDate: string; otherShort: string }) {
  const options = ALTERNATIVES.filter((id) => !list.villas.some((v) => v.villaId === id))
  const gone = list.villas.find((v) => isSoldOut(s.soldOut, v.villaId, list.dateId))!
  const goneTotal = villaTotal(gone.villaId)
  return (
    <div className="bg-cream px-3 pt-3 pb-3.5 space-y-3">
      {options.length > 0 && (
        <>
          <div className="font-ui text-xs text-ink">Still free for {dateOf(list).short} · similar size, area & price</div>
          <div className="flex gap-2.5">
            {options.map((id) => {
              const a = villaInfo(id)
              const tot = villaTotal(id)
              const delta = goneTotal - tot
              return (
                <div key={id} className="flex-1 rounded border border-line bg-white overflow-hidden">
                  <img src={a.img} alt="" className="w-full h-[78px] object-cover" style={{ objectPosition: a.imgPos }} />
                  <div className="p-2.5 space-y-0.5">
                    <div className="font-ui font-light text-[11px] text-ink3">{a.area} · ★ {a.rating}</div>
                    <div className="font-serif text-[15px] leading-5 text-brown">{a.name}</div>
                    <div className="flex items-baseline gap-1"><span className="font-num font-bold text-sm text-ink">{inr(tot)}</span><span className="font-num font-semibold text-[11px] text-brown">≈ {inr(perPerson(tot, list.guests))} pp</span></div>
                    <div className="font-ui font-light text-[11px] text-green">✓ Fits {a.maxGuests} · {delta > 0 ? `${inr(delta)} cheaper` : a.highlight}</div>
                    <button onClick={() => d({ type: 'addVilla', listId: list.id, villaId: id })} className="mt-1.5 w-full rounded-[2px] border border-primary py-1.5 font-ui font-light text-xs text-primary hover:bg-cream">+ Add to list</button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
      <div className="flex items-center gap-2 rounded border border-line bg-white px-3 py-2.5 font-ui">
        <IconCalendar className="w-5 h-5 text-ink2 shrink-0" />
        <div className="flex-1">
          <div className="text-xs text-ink">{villaInfo(gone.villaId).name} is free {otherShort}</div>
          <div className="text-[11px] font-light text-ink3">{isOrg ? 'Moving dates re-prices every villa for everyone' : `Only ${member(list.organiser).name} (organiser) can move the dates`}</div>
        </div>
        {isOrg && (
          <button onClick={() => d({ type: 'edit', listId: list.id, dateId: DATES.find((x) => x.label === otherDate)!.id, guests: list.guests })} className="text-xs text-primary whitespace-nowrap">Move dates</button>
        )}
      </div>
    </div>
  )
}

function StickyBar({ s, d, list, pick, recovering, isOrg }: Props & { list: GroupList; pick: ReturnType<typeof groupPick>; recovering: boolean; isOrg: boolean }) {
  const signed = s.signedIn[s.viewer]
  let left: { a: string; aC?: string; b: string; c: string }
  let btn: { label: string; on: () => void } | null = null

  if (list.booked) {
    const tot = villaTotal(list.booked.villaId)
    const by = list.booked.by === s.viewer ? 'you' : member(list.booked.by).name
    left = { a: `Booked ✓ · paid by ${by}`, aC: 'text-green', b: villaInfo(list.booked.villaId).name, c: `≈ ${inr(perPerson(tot, list.guests))} each · settle with ${by}` }
    btn = list.booked.by === s.viewer ? { label: 'Share split', on: () => d({ type: 'invite', listId: list.id, reason: 'split' }) } : null
  } else if (pick) {
    const tot = villaTotal(pick.villaId)
    left = {
      a: `Group’s pick · ${pick.ins} of ${list.members.length} in${pick.tiedWith.length ? ' · tied' : ''}`, aC: 'text-teal',
      b: villaInfo(pick.villaId).name,
      c: signed ? `${inr(tot)} · ≈ ${inr(perPerson(tot, list.guests))} each` : `Sign in to book · you pay ${inr(tot)}`,
    }
    btn = { label: 'Book for group', on: () => d({ type: 'sheet', sheet: signed ? { type: 'book', villaId: pick.villaId } : { type: 'signin', villaId: pick.villaId } }) }
  } else if (recovering) {
    left = isOrg
      ? { a: 'No group pick right now', aC: 'text-red', b: 'Tell the group', c: 'Share the new options' }
      : { a: 'No group pick right now', aC: 'text-red', b: 'Pick a new favourite', c: 'Your old picks are saved' }
    btn = isOrg ? { label: 'Notify group', on: () => d({ type: 'invite', listId: list.id, reason: 'soldout' }) } : null
  } else {
    const need = Math.ceil(list.members.length / 2)
    left = { a: 'No group pick yet', aC: 'text-ink3', b: 'Keep picking', c: `A villa needs ${need} of ${list.members.length} in` }
  }

  return (
    <div className="shrink-0 border-t border-line bg-white px-5 py-3.5 flex items-center gap-3">
      <div className="flex-1 min-w-0">
        <div className={`font-ui font-light text-[11px] ${left.aC ?? ''}`}>{left.a}</div>
        <div className="font-serif text-base leading-[22px] text-brown truncate">{left.b}</div>
        <div className="font-num text-xs text-ink2 truncate">{left.c}</div>
      </div>
      {btn && <Button onClick={btn.on} className="whitespace-nowrap">{btn.label}</Button>}
    </div>
  )
}

/* =================================================================== */
/* Group chat (illustrative)                                            */
/* =================================================================== */

export function ChatScreen({ s, d, listId }: Props & { listId: string }) {
  const list = s.lists.find((l) => l.id === listId)!
  return (
    <div className="flex flex-col h-full bg-[#EFE7DD]">
      <div className="h-[60px] shrink-0 flex items-center gap-2.5 px-3 bg-[#F7F5F2] border-b border-line">
        <button aria-label="Back to list" onClick={() => d({ type: 'go', screen: { name: 'list', listId } })} className="text-ink p-1"><IconBack /></button>
        <AvatarStack ids={list.members} size={26} max={3} />
        <div className="font-ui">
          <div className="text-[15px] font-medium text-ink">{list.name.replace(' 🎂', '')} 🎉</div>
          <div className="text-[11px] font-light text-ink3">{list.members.map((m) => member(m).name).slice(0, 4).join(', ')}{list.members.length > 4 ? ` +${list.members.length - 4}` : ''}</div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-2.5">
        <div className="text-center"><span className="inline-block rounded-md bg-white px-2.5 py-1 font-ui font-light text-[11px] text-ink3">Today</span></div>
        {s.chat.map((m) => {
          const me = m.by === s.viewer
          return (
            <div key={m.id} className={`flex ${me ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[78%] rounded-lg ${me ? 'bg-[#D9FDD3]' : 'bg-white'} ${m.kind === 'invite' ? 'p-1' : 'px-2.5 py-1.5'} shadow-[0_1px_0_rgba(0,0,0,.06)]`}>
                {!me && <div className="font-ui text-xs font-medium px-0.5" style={{ color: member(m.by).color }}>{member(m.by).name}</div>}
                {m.kind === 'invite' ? (
                  <>
                    <button onClick={() => d({ type: 'openInvite', listId: m.listId })} className="block w-full text-left rounded-md overflow-hidden bg-[#CDEBC6] hover:brightness-95 transition">
                      <img src="/img/waterfall.jpg" alt="" className="w-full h-[130px] object-cover" />
                      <span className="block px-2.5 pt-2 pb-2.5 font-ui">
                        <span className="block text-sm font-medium text-ink">{m.title}</span>
                        <span className="block text-xs font-light text-ink2 mt-0.5">{m.text}</span>
                        <span className="block text-[11px] font-light text-ink3 mt-1">spacez.co · tap to open</span>
                      </span>
                    </button>
                    <div className="px-1.5 pt-1 font-ui font-light text-[10px] text-ink3 text-right">{m.time} ✓✓</div>
                  </>
                ) : (
                  <>
                    <div className="font-ui font-light text-sm text-ink">{m.text}</div>
                    <div className="font-ui font-light text-[10px] text-ink3 text-right">{m.time}</div>
                  </>
                )}
              </div>
            </div>
          )
        })}
        <p className="text-center font-ui font-light text-[10px] text-ink3 pt-2">Generic chat UI, shown only to illustrate the shared link. Tap the preview to open it as a friend.</p>
      </div>
      <div className="h-14 shrink-0 bg-[#F7F5F2] px-3 flex items-center">
        <div className="flex-1 rounded-full bg-white px-4 py-2 font-ui font-light text-sm text-ink3">Message</div>
      </div>
    </div>
  )
}
