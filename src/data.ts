export type MemberId = 'V' | 'P' | 'R' | 'A' | 'K' | 'N' | 'S' | 'D'
export type Pick = 'in' | 'out'

export interface Member {
  id: MemberId
  name: string
  color: string
}

export const MEMBERS: Member[] = [
  { id: 'V', name: 'Varun', color: '#C16B3E' },
  { id: 'P', name: 'Priya', color: '#00B9A2' },
  { id: 'R', name: 'Rahul', color: '#4091F9' },
  { id: 'A', name: 'Aisha', color: '#418B47' },
  { id: 'K', name: 'Karan', color: '#796355' },
  { id: 'N', name: 'Neha', color: '#B88400' },
  { id: 'S', name: 'Sneha', color: '#9A5632' },
  { id: 'D', name: 'Arjun', color: '#7D827D' },
]

export const member = (id: MemberId) => MEMBERS.find((m) => m.id === id)!

export interface DateOption {
  id: string
  label: string
  short: string
}

export const DATES: DateOption[] = [
  { id: 'dec11', label: 'Fri 11 – Sun 13 Dec', short: '11–13 Dec' },
  { id: 'dec18', label: 'Fri 18 – Sun 20 Dec', short: '18–20 Dec' },
]
export const NIGHTS = 2

/** A villa in the Spacez catalogue. Nightly price is for a full house up to maxGuests. */
export interface CatalogueVilla {
  id: string
  name: string
  area: string
  rating: string
  img: string
  imgPos?: string
  maxGuests: number
  bedrooms: number
  nightly: number
  highlight: string
}

export const CATALOGUE: CatalogueVilla[] = [
  { id: 'waterfall', name: 'Waterfall Manor', area: 'HSR Layout', rating: '4.9', img: '/img/waterfall.jpg', maxGuests: 10, bedrooms: 4, nightly: 15750, highlight: 'Terrace + BBQ' },
  { id: 'cascade', name: 'Cascade Castle', area: 'Koramangala', rating: '4.9', img: '/img/cascade.jpg', maxGuests: 16, bedrooms: 5, nightly: 16750, highlight: 'Party friendly' },
  { id: 'gatsby', name: 'Gatsby Grandeur', area: 'JP Nagar', rating: '4.9', img: '/img/gatsby.jpg', maxGuests: 11, bedrooms: 5, nightly: 16350, highlight: 'Private theatre' },
  { id: 'bohemian', name: 'Bohemian Escapade', area: 'Indiranagar', rating: '4.4', img: '/img/bohemian.jpg', maxGuests: 4, bedrooms: 2, nightly: 12750, highlight: 'Workspace' },
  { id: 'magnum', name: 'Magnum Opus', area: 'Brookefield', rating: '4.9', img: '/img/magnum.jpg', maxGuests: 12, bedrooms: 5, nightly: 14750, highlight: 'Private theatre' },
  { id: 'lucent', name: 'Lucent Luxe', area: 'Jakkur', rating: '5.0', img: '/img/gatsby.jpg', imgPos: '85% 40%', maxGuests: 8, bedrooms: 4, nightly: 17750, highlight: 'Party friendly' },
]

export const villaInfo = (id: string) => CATALOGUE.find((v) => v.id === id)!

export interface Note {
  id: string
  by: MemberId
  pick: Pick
  text: string
}

export interface ListVilla {
  villaId: string
  addedBy: MemberId
  /** Total for the list's dates/guests at the moment it was saved. */
  savedTotal: number
  picks: Partial<Record<MemberId, Pick>>
  notes: Note[]
}

export interface GroupList {
  id: string
  name: string
  organiser: MemberId
  members: MemberId[]
  dateId: string
  guests: number
  villas: ListVilla[]
  booked?: { villaId: string; by: MemberId }
}

/** Live availability, keyed by villa → date ids it is sold out on. */
export type SoldOut = Record<string, string[]>

export const INITIAL_LISTS: GroupList[] = [
  {
    id: 'rahul30',
    name: "Rahul's 30th 🎂",
    organiser: 'V',
    members: ['V', 'P', 'R', 'A', 'K', 'N', 'S', 'D'],
    dateId: 'dec11',
    guests: 8,
    villas: [
      {
        villaId: 'waterfall', addedBy: 'V', savedTotal: 31500,
        picks: { V: 'in', P: 'in', R: 'in', A: 'in', K: 'in', N: 'out' },
        notes: [
          { id: 'n1', by: 'P', pick: 'in', text: 'Terrace + BBQ = perfect for the cake moment 🎉' },
          { id: 'n2', by: 'N', pick: 'out', text: 'Bit far from Whitefield for me, but I’ll manage' },
          { id: 'n3', by: 'K', pick: 'in', text: 'Saw it on Insta, the pergola is gorgeous' },
        ],
      },
      {
        villaId: 'cascade', addedBy: 'P', savedTotal: 33500,
        picks: { P: 'in', K: 'in', N: 'in', V: 'out', R: 'out', A: 'out' },
        notes: [
          { id: 'n4', by: 'R', pick: 'out', text: 'Koramangala parking on a Saturday night is a nightmare' },
          { id: 'n5', by: 'P', pick: 'in', text: 'Fits all 8 easily and it’s party friendly' },
        ],
      },
      {
        villaId: 'gatsby', addedBy: 'R', savedTotal: 31500,
        picks: { R: 'in', N: 'in', P: 'out', A: 'out' },
        notes: [],
      },
      {
        villaId: 'bohemian', addedBy: 'A', savedTotal: 25500,
        picks: {},
        notes: [],
      },
    ],
  },
]

export const ALTERNATIVES = ['magnum', 'lucent']

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
export const perPerson = (total: number, guests: number) => Math.round(total / guests / 10) * 10
