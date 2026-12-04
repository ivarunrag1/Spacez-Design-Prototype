import {
  ALTERNATIVES, DATES, INITIAL_LISTS, NIGHTS, villaInfo,
  type GroupList, type ListVilla, type MemberId, type Pick, type SoldOut,
} from './data'

export type Screen =
  | { name: 'wishlist' }
  | { name: 'list'; listId: string }
  | { name: 'villa'; villaId: string; listId?: string }
  | { name: 'chat'; listId: string }

export type Sheet =
  | { type: 'save'; villaId: string }
  | { type: 'create'; villaId?: string }
  | { type: 'join' }
  | { type: 'book'; villaId: string }
  | { type: 'signin'; villaId: string }
  | { type: 'notes'; villaId: string }
  | { type: 'add' }
  | { type: 'edit' }

export type ChatMsg =
  | { id: string; kind: 'text'; by: MemberId; text: string; time: string }
  | { id: string; kind: 'invite'; by: MemberId; listId: string; title: string; text: string; time: string }

export interface State {
  viewer: MemberId
  joined: Partial<Record<MemberId, boolean>>
  signedIn: Partial<Record<MemberId, boolean>>
  screen: Screen
  sheet: Sheet | null
  lists: GroupList[]
  soldOut: SoldOut
  chat: ChatMsg[]
  toast: string | null
  seq: number
}

export const initialState = (): State => ({
  viewer: 'V',
  joined: { V: true },
  signedIn: { V: true },
  screen: { name: 'wishlist' },
  sheet: null,
  lists: structuredClone(INITIAL_LISTS),
  soldOut: {},
  chat: [
    { id: 'c1', kind: 'text', by: 'P', text: 'So where are we doing this?? 🥳', time: '9:38 PM' },
    { id: 'c2', kind: 'text', by: 'R', text: 'Somewhere with a terrace pls 🙏', time: '9:39 PM' },
  ],
  toast: null,
  seq: 100,
})

/* ---------- derived helpers ---------- */

export const villaTotal = (villaId: string) => villaInfo(villaId).nightly * NIGHTS
export const dateOf = (list: GroupList) => DATES.find((d) => d.id === list.dateId)!
export const isSoldOut = (soldOut: SoldOut, villaId: string, dateId: string) =>
  (soldOut[villaId] ?? []).includes(dateId)
export const fits = (list: GroupList, villaId: string) => villaInfo(villaId).maxGuests >= list.guests

export function tally(lv: ListVilla, list: GroupList) {
  const ins = list.members.filter((m) => lv.picks[m] === 'in')
  const outs = list.members.filter((m) => lv.picks[m] === 'out')
  return { ins, outs, yet: list.members.length - ins.length - outs.length }
}

export const pickedMembers = (list: GroupList) =>
  list.members.filter((m) => list.villas.some((v) => v.picks[m]))

/**
 * Group's pick: the available villa that fits the group with the most "Count me in"s,
 * as long as at least half the group is in. Two villas level on in/out = tied.
 */
export function groupPick(list: GroupList, soldOut: SoldOut) {
  const ranked = list.villas
    .filter((v) => fits(list, v.villaId) && !isSoldOut(soldOut, v.villaId, list.dateId))
    .map((v) => ({ v, ...tally(v, list) }))
    .sort((a, b) => b.ins.length - a.ins.length || a.outs.length - b.outs.length)
  const top = ranked[0]
  if (!top || top.ins.length < Math.ceil(list.members.length / 2)) return null
  const tied = ranked.filter((r) => r.ins.length === top.ins.length && r.outs.length === top.outs.length)
  return { villaId: top.v.villaId, ins: top.ins.length, tiedWith: tied.slice(1).map((t) => t.v.villaId) }
}

/* ---------- actions ---------- */

export type Action =
  | { type: 'viewer'; id: MemberId }
  | { type: 'go'; screen: Screen }
  | { type: 'sheet'; sheet: Sheet | null }
  | { type: 'pick'; listId: string; villaId: string; pick: Pick }
  | { type: 'note'; listId: string; villaId: string; text: string }
  | { type: 'addVilla'; listId: string; villaId: string }
  | { type: 'removeVilla'; listId: string; villaId: string }
  | { type: 'save'; listId: string; villaId: string }
  | { type: 'create'; name: string; dateId: string; guests: number; villaId?: string }
  | { type: 'edit'; listId: string; dateId: string; guests: number }
  | { type: 'join' }
  | { type: 'signIn' }
  | { type: 'book'; listId: string; villaId: string }
  | { type: 'sellOut'; listId: string }
  | { type: 'friendsRespond'; listId: string }
  | { type: 'invite'; listId: string; reason: 'invite' | 'soldout' | 'split' }
  | { type: 'openInvite'; listId: string }
  | { type: 'toast'; text: string | null }
  | { type: 'reset' }

const mapList = (s: State, id: string, f: (l: GroupList) => GroupList): GroupList[] =>
  s.lists.map((l) => (l.id === id ? f(l) : l))
const mapVilla = (l: GroupList, villaId: string, f: (v: ListVilla) => ListVilla): GroupList => ({
  ...l, villas: l.villas.map((v) => (v.villaId === villaId ? f(v) : v)),
})

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'viewer':
      return {
        ...s, viewer: a.id,
        sheet: a.id !== 'V' && !s.joined[a.id] && s.screen.name === 'list' ? { type: 'join' } : null,
      }
    case 'go':
      return { ...s, screen: a.screen, sheet: null }
    case 'sheet':
      return { ...s, sheet: a.sheet }
    case 'toast':
      return { ...s, toast: a.text }
    case 'reset':
      return initialState()

    case 'pick':
      return {
        ...s,
        lists: mapList(s, a.listId, (l) =>
          mapVilla(l, a.villaId, (v) => ({ ...v, picks: { ...v.picks, [s.viewer]: a.pick } }))),
      }

    case 'note': {
      const seq = s.seq + 1
      return {
        ...s, seq,
        lists: mapList(s, a.listId, (l) =>
          mapVilla(l, a.villaId, (v) => ({
            ...v,
            notes: [{ id: 'n' + seq, by: s.viewer, pick: v.picks[s.viewer] ?? 'in', text: a.text }, ...v.notes],
          }))),
        toast: 'Note added for the group',
      }
    }

    case 'addVilla': {
      const list = s.lists.find((l) => l.id === a.listId)!
      if (list.villas.some((v) => v.villaId === a.villaId)) return { ...s, toast: `Already in ${list.name}` }
      return {
        ...s, sheet: null,
        lists: mapList(s, a.listId, (l) => ({
          ...l,
          villas: [...l.villas, { villaId: a.villaId, addedBy: s.viewer, savedTotal: villaTotal(a.villaId), picks: { [s.viewer]: 'in' }, notes: [] }],
        })),
        toast: `${villaInfo(a.villaId).name} added · everyone can pick`,
      }
    }

    case 'removeVilla':
      return {
        ...s,
        lists: mapList(s, a.listId, (l) => ({ ...l, villas: l.villas.filter((v) => v.villaId !== a.villaId) })),
        toast: `${villaInfo(a.villaId).name} removed`,
      }

    case 'save': {
      const next = reducer(s, { type: 'addVilla', listId: a.listId, villaId: a.villaId })
      return { ...next, screen: { name: 'list', listId: a.listId }, sheet: null }
    }

    case 'create': {
      const id = 'list' + (s.seq + 1)
      const list: GroupList = {
        id, name: a.name || 'New trip', organiser: s.viewer, members: [s.viewer],
        dateId: a.dateId, guests: a.guests,
        villas: a.villaId ? [{ villaId: a.villaId, addedBy: s.viewer, savedTotal: villaTotal(a.villaId), picks: { [s.viewer]: 'in' }, notes: [] }] : [],
      }
      return { ...s, seq: s.seq + 1, lists: [...s.lists, list], screen: { name: 'list', listId: id }, sheet: null, toast: 'Group list created' }
    }

    case 'edit': {
      const list = s.lists.find((l) => l.id === a.listId)!
      const changed = list.dateId !== a.dateId || list.guests !== a.guests
      return {
        ...s, sheet: null,
        lists: mapList(s, a.listId, (l) => ({ ...l, dateId: a.dateId, guests: a.guests })),
        toast: changed ? 'Prices updated for everyone · group notified' : null,
      }
    }

    case 'join':
      return { ...s, joined: { ...s.joined, [s.viewer]: true }, sheet: null, toast: 'You’re in! Pick the villas you like' }

    case 'signIn': {
      const villaId = s.sheet?.type === 'signin' ? s.sheet.villaId : ''
      return { ...s, signedIn: { ...s.signedIn, [s.viewer]: true }, sheet: villaId ? { type: 'book', villaId } : null }
    }

    case 'book':
      return {
        ...s, sheet: null,
        lists: mapList(s, a.listId, (l) => ({ ...l, booked: { villaId: a.villaId, by: s.viewer } })),
        toast: 'Booked! Everyone in the list has been told',
      }

    case 'sellOut': {
      const list = s.lists.find((l) => l.id === a.listId)!
      const target = groupPick(list, s.soldOut)?.villaId ?? list.villas.find((v) => !isSoldOut(s.soldOut, v.villaId, list.dateId))?.villaId
      if (!target) return s
      return {
        ...s, sheet: null,
        soldOut: { ...s.soldOut, [target]: [...(s.soldOut[target] ?? []), list.dateId] },
      }
    }

    case 'friendsRespond': {
      // Friends who loved the sold-out villa react to the newest available alternative.
      const list = s.lists.find((l) => l.id === a.listId)!
      const gone = list.villas.find((v) => isSoldOut(s.soldOut, v.villaId, list.dateId))
      const alt = [...list.villas].reverse().find((v) => ALTERNATIVES.includes(v.villaId) && !isSoldOut(s.soldOut, v.villaId, list.dateId) && fits(list, v.villaId))
      if (!gone || !alt) return { ...s, toast: 'Add an alternative first, then friends can pick it' }
      const fans = list.members.filter((m) => gone.picks[m] === 'in' && m !== s.viewer)
      const picks = { ...alt.picks }
      fans.forEach((m) => { picks[m] = 'in' })
      if (!picks.N) picks.N = 'out'
      const note = { id: 'n' + (s.seq + 1), by: 'A' as MemberId, pick: 'in' as Pick, text: '₹2k cheaper AND a private theatre for the late-night movie 🍿' }
      return {
        ...s, seq: s.seq + 1,
        lists: mapList(s, a.listId, (l) => mapVilla(l, alt.villaId, (v) => ({ ...v, picks, notes: [note, ...v.notes] }))),
        toast: `${fans.length} friends picked ${villaInfo(alt.villaId).name}`,
      }
    }

    case 'invite': {
      const list = s.lists.find((l) => l.id === a.listId)!
      const seq = s.seq + 1
      const d = dateOf(list)
      const msg: ChatMsg =
        a.reason === 'invite'
          ? { id: 'c' + seq, kind: 'invite', by: s.viewer, listId: list.id, title: `Pick a villa for ${list.name}`, text: `${list.villas.length} villas · ${d.label} · ${list.guests} guests. Tap to pick, no sign-in needed.`, time: 'now' }
          : a.reason === 'soldout'
            ? { id: 'c' + seq, kind: 'invite', by: s.viewer, listId: list.id, title: 'Our pick sold out 😩 Pick again?', text: `New options added for ${d.short}. Your old picks are saved.`, time: 'now' }
            : { id: 'c' + seq, kind: 'text', by: s.viewer, text: splitText(list), time: 'now' }
      return { ...s, seq, chat: [...s.chat, msg], screen: { name: 'chat', listId: list.id }, sheet: null }
    }

    case 'openInvite':
      return {
        ...s,
        viewer: s.viewer === 'V' ? 'D' : s.viewer,
        screen: { name: 'list', listId: a.listId },
        sheet: s.joined.D ? null : { type: 'join' },
      }
  }
}

function splitText(list: GroupList) {
  const b = list.booked
  if (!b) return ''
  const total = villaTotal(b.villaId)
  return `Booked ${villaInfo(b.villaId).name} ✓ ${inrPlain(total)} total → ≈ ${inrPlain(Math.round(total / list.guests / 10) * 10)} each. UPI me when you can 🙏`
}
const inrPlain = (n: number) => '₹' + n.toLocaleString('en-IN')
