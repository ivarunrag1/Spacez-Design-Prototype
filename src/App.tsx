import { useCallback, useEffect, useReducer, useState, type Dispatch } from 'react'
import { ALTERNATIVES } from './data'
import { groupPick, initialState, isSoldOut, reducer, type Action, type State } from './state'
import { ChatScreen, ListScreen, VillaScreen, WishlistScreen } from './screens'
import { Sheets } from './sheets'
import { Logo, Toast } from './ui'

export default function App() {
  const [s, d] = useReducer(reducer, undefined, initialState)
  const [demoOpen, setDemoOpen] = useState(false)
  const clearToast = useCallback(() => d({ type: 'toast', text: null }), [])

  // After the organiser tells the group about a sell-out, friends respond to the new option.
  const last = s.chat[s.chat.length - 1]
  useEffect(() => {
    if (last?.kind !== 'invite' || !last.title.includes('sold out')) return
    const list = s.lists.find((l) => l.id === last.listId)
    const hasAlt = list?.villas.some((v) => ALTERNATIVES.includes(v.villaId) && !isSoldOut(s.soldOut, v.villaId, list.dateId))
    if (!hasAlt) return
    const t = setTimeout(() => d({ type: 'friendsRespond', listId: last.listId }), 2500)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last?.id])

  const screen = (() => {
    switch (s.screen.name) {
      case 'wishlist': return <WishlistScreen s={s} d={d} />
      case 'villa': return <VillaScreen s={s} d={d} villaId={s.screen.villaId} />
      case 'chat': return <ChatScreen s={s} d={d} listId={s.screen.listId} />
      case 'list': {
        const id = s.screen.listId
        const list = s.lists.find((l) => l.id === id)
        return list ? <ListScreen s={s} d={d} list={list} /> : <WishlistScreen s={s} d={d} />
      }
    }
  })()

  return (
    <div className="min-h-[100dvh] bg-[#2C2C2C] lg:flex lg:items-center lg:justify-center lg:gap-14 lg:p-8">
      <aside className="hidden lg:block w-[340px] text-white/90 font-ui">
        <Intro />
        <DemoControls s={s} d={d} />
      </aside>

      {/* Phone */}
      <div className="relative mx-auto w-full h-[100dvh] bg-white overflow-hidden lg:w-[393px] lg:h-[852px] lg:rounded-[44px] lg:ring-[10px] lg:ring-black lg:shadow-2xl">
        <div className="hidden lg:flex h-10 items-center justify-between px-6 text-[13px] font-num font-semibold text-ink">
          <span>9:30</span><span className="tracking-tighter">▂▄▆ ◔</span>
        </div>
        <div className="absolute inset-0 lg:top-10 flex flex-col">{screen}</div>
        <Sheets s={s} d={d} />
        {s.toast && <Toast text={s.toast} onDone={clearToast} />}

        {/* Mobile demo toggle */}
        <button onClick={() => setDemoOpen(true)} className="lg:hidden absolute top-3.5 right-14 z-30 rounded-full bg-ink text-white text-[11px] font-ui px-2.5 py-1">Demo ⚙</button>
        {demoOpen && (
          <div className="lg:hidden absolute inset-0 z-[60] bg-[#2C2C2C]/95 text-white overflow-y-auto p-6 font-ui">
            <button onClick={() => setDemoOpen(false)} className="float-right text-sm underline">Close</button>
            <Intro />
            <DemoControls s={s} d={(a) => { d(a); if (a.type !== 'viewer') setDemoOpen(false) }} />
          </div>
        )}
      </div>
    </div>
  )
}

function Intro() {
  return (
    <div className="mb-6">
      <div className="bg-white inline-block rounded px-2.5 py-1.5 mb-4"><Logo /></div>
      <h1 className="font-serif text-[28px] leading-9 text-white">Group Wishlist</h1>
      <p className="text-sm font-light text-white/70 mt-2 leading-relaxed">
        Concept for Spacez: friends save villas to one shared list, see live per-person prices for the same dates, pick together and recover if the favourite sells out.
      </p>
    </div>
  )
}

function DemoControls({ s, d }: { s: State; d: Dispatch<Action> }) {
  const list = s.lists[0]
  const pick = groupPick(list, s.soldOut)
  const recovering = list.villas.some((v) => isSoldOut(s.soldOut, v.villaId, list.dateId)) && !pick
  const seg = (active: boolean) => `flex-1 rounded px-3 py-2 text-xs transition ${active ? 'bg-white text-ink' : 'text-white/80 hover:bg-white/10'}`
  return (
    <div className="space-y-5 text-sm">
      <div>
        <div className="text-[11px] uppercase tracking-widest text-white/50 mb-2">Viewing as</div>
        <div className="flex gap-1 rounded-md bg-white/10 p-1">
          <button className={seg(s.viewer === 'V')} onClick={() => d({ type: 'viewer', id: 'V' })}>Varun · organiser</button>
          <button className={seg(s.viewer === 'D')} onClick={() => d({ type: 'viewer', id: 'D' })}>Arjun · friend via link</button>
        </div>
      </div>

      <div>
        <div className="text-[11px] uppercase tracking-widest text-white/50 mb-2">Simulate</div>
        <div className="grid gap-2">
          <DemoBtn disabled={!!list.booked || recovering} onClick={() => { d({ type: 'go', screen: { name: 'list', listId: list.id } }); d({ type: 'sellOut', listId: list.id }) }}>
            ⚠ The group’s pick sells out
          </DemoBtn>
          <DemoBtn disabled={!!list.booked} onClick={() => { d({ type: 'go', screen: { name: 'list', listId: list.id } }); d({ type: 'friendsRespond', listId: list.id }) }}>
            Friends pick the new option
          </DemoBtn>
        </div>
      </div>

      <div>
        <div className="text-[11px] uppercase tracking-widest text-white/50 mb-2">Jump to</div>
        <div className="grid grid-cols-2 gap-2">
          <DemoBtn onClick={() => d({ type: 'go', screen: { name: 'wishlist' } })}>Wishlist</DemoBtn>
          <DemoBtn onClick={() => d({ type: 'go', screen: { name: 'list', listId: list.id } })}>Group list</DemoBtn>
          <DemoBtn onClick={() => d({ type: 'go', screen: { name: 'villa', villaId: 'waterfall' } })}>Villa page</DemoBtn>
          <DemoBtn onClick={() => d({ type: 'go', screen: { name: 'chat', listId: list.id } })}>Group chat</DemoBtn>
        </div>
      </div>

      <div className="rounded-md bg-white/5 p-4">
        <div className="text-[11px] uppercase tracking-widest text-white/50 mb-2">Try this</div>
        <ol className="list-decimal list-inside space-y-1.5 text-[13px] font-light text-white/80">
          <li>Open the group list, tap <b className="font-normal text-white">Invite</b>, then tap the link as Arjun</li>
          <li>Pick villas and post a note; the tally updates</li>
          <li>Hit <b className="font-normal text-white">“sells out”</b>, add Magnum Opus, then <b className="font-normal text-white">Notify group</b></li>
          <li>Book as Varun (or as Arjun, who signs in first)</li>
        </ol>
      </div>

      <div className="flex items-center justify-between text-[11px] text-white/50">
        <button onClick={() => d({ type: 'reset' })} className="underline hover:text-white">Reset demo</button>
        <span>Built with Claude Code · designs by Varun R</span>
      </div>
    </div>
  )
}

function DemoBtn({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button disabled={disabled} onClick={onClick} className="rounded-md border border-white/20 px-3 py-2 text-left text-[13px] font-light hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-transparent transition">
      {children}
    </button>
  )
}
