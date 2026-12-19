import { BERTH_TYPE_LABELS, formatCurrency } from '../utils/formatters'

function BerthButton({ berth, isSelected, onToggle }) {
  const isAvailable = berth.status === 'AVAILABLE'
  const isBooked = berth.status === 'BOOKED'
  const isUnavailable = berth.status === 'UNAVAILABLE'

  let styleClasses =
    'bg-emerald-50 border-emerald-500 text-emerald-950 hover:bg-emerald-100 hover:-translate-y-0.5 hover:shadow-md cursor-pointer'

  if (isSelected) {
    styleClasses =
      'bg-amber-300 border-amber-600 text-amber-950 ring-2 ring-amber-400 shadow-md -translate-y-0.5 cursor-pointer'
  } else if (isBooked) {
    styleClasses =
      'bg-rose-100 border-rose-300 text-rose-800 opacity-85 cursor-not-allowed'
  } else if (isUnavailable) {
    styleClasses =
      'bg-slate-200 border-slate-300 text-slate-500 opacity-75 cursor-not-allowed'
  }

  const label = BERTH_TYPE_LABELS[berth.berthType] || berth.berthType
  const statusText = isSelected
    ? 'Selected'
    : isAvailable
    ? 'Available'
    : isBooked
    ? 'Booked'
    : 'Unavailable'

  return (
    <button
      type="button"
      disabled={!isAvailable && !isSelected}
      onClick={() => onToggle(berth)}
      title={`Berth ${berth.berthLabel} • ${label}${berth.window ? ' • Window' : ''} • ${statusText} • ${formatCurrency(berth.fare)}`}
      className={`relative w-full h-14 rounded-xl border-2 flex flex-col items-center justify-center transition-all select-none ${styleClasses}`}
    >
      <span className="text-sm font-extrabold leading-none">{berth.berthLabel}</span>
      <span className="text-[10px] font-bold tracking-wider mt-1 uppercase opacity-85">
        {berth.berthType}
      </span>
      {berth.window && (
        <span
          className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-sky-500"
          title="Window side"
        />
      )}
    </button>
  )
}

function groupByBay(berths) {
  const map = new Map()
  for (const b of berths) {
    if (!map.has(b.bayNumber)) {
      map.set(b.bayNumber, [])
    }
    map.get(b.bayNumber).push(b)
  }
  return Array.from(map.entries()).map(([bayNumber, items]) => ({
    bayNumber,
    items: items.sort((a, b) => a.positionInBay - b.positionInBay),
  }))
}

export default function CoachVisualLayout({ seatMap, selectedBerthIds, onToggleBerth }) {
  if (!seatMap) return null

  const selectedSet = new Set(selectedBerthIds)
  const bays = groupByBay(seatMap.berths)
  const classCode = seatMap.classCode

  const findPos = (items, pos) => items.find((b) => b.positionInBay === pos)

  return (
    <div className="space-y-5">
      {/* Seat Status Legend */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-md bg-emerald-50 border-2 border-emerald-500 inline-block" />
            <span className="text-slate-700">Available ({seatMap.availableCount})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-md bg-amber-300 border-2 border-amber-600 inline-block" />
            <span className="text-slate-700">Selected ({selectedBerthIds.length})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-md bg-rose-100 border-2 border-rose-300 inline-block" />
            <span className="text-slate-700">Booked ({seatMap.bookedCount})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-md bg-slate-200 border-2 border-slate-300 inline-block" />
            <span className="text-slate-700">Unavailable ({seatMap.unavailableCount})</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="w-2 h-2 rounded-full bg-sky-500 inline-block" />
          <span>Window Berth / Seat</span>
        </div>
      </div>

      {/* Coach Shell */}
      <div className="bg-white rounded-3xl border-2 border-navy-200 shadow-sm overflow-hidden">
        {/* Coach Header Bar */}
        <div className="bg-navy-950 text-white px-5 py-3 flex items-center justify-between text-xs font-bold tracking-wider uppercase">
          <span>← Engine Direction</span>
          <span className="bg-navy-800 px-3 py-1 rounded-full text-sky-300">
            Coach {seatMap.coachCode} • {seatMap.className} ({classCode})
          </span>
          <span>Guard Direction →</span>
        </div>

        {/* Berth Legend Abbreviations */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-2 text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1 justify-center">
          {classCode === 'CC' ? (
            <>
              <span><strong>WS:</strong> Window Seat</span>
              <span><strong>MS:</strong> Middle Seat</span>
              <span><strong>AS:</strong> Aisle Seat</span>
            </>
          ) : (
            <>
              <span><strong>LB:</strong> Lower Berth</span>
              {classCode === '3A' || classCode === 'SL' ? <span><strong>MB:</strong> Middle Berth</span> : null}
              <span><strong>UB:</strong> Upper Berth</span>
              {classCode !== '1A' ? (
                <>
                  <span><strong>SL:</strong> Side Lower</span>
                  <span><strong>SU:</strong> Side Upper</span>
                </>
              ) : null}
            </>
          )}
        </div>

        {/* Coach Interior */}
        <div className="p-4 sm:p-6 bg-slate-100/70 space-y-4">
          {bays.map(({ bayNumber, items }) => {
            if (classCode === 'CC') {
              return (
                <div
                  key={bayNumber}
                  className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-bold uppercase text-slate-400 w-14 shrink-0">
                      Row {bayNumber}
                    </span>
                    <div className="flex-1 grid grid-cols-12 gap-2 items-center">
                      <div className="col-span-6 grid grid-cols-3 gap-2">
                        {[1, 2, 3].map((pos) => {
                          const b = findPos(items, pos)
                          return b ? (
                            <BerthButton
                              key={b.berthId}
                              berth={b}
                              isSelected={selectedSet.has(b.berthId)}
                              onToggle={onToggleBerth}
                            />
                          ) : null
                        })}
                      </div>
                      <div className="col-span-2 flex justify-center">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                          Aisle
                        </span>
                      </div>
                      <div className="col-span-4 grid grid-cols-2 gap-2">
                        {[4, 5].map((pos) => {
                          const b = findPos(items, pos)
                          return b ? (
                            <BerthButton
                              key={b.berthId}
                              berth={b}
                              isSelected={selectedSet.has(b.berthId)}
                              onToggle={onToggleBerth}
                            />
                          ) : null
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )
            }

            if (classCode === '1A') {
              return (
                <div
                  key={bayNumber}
                  className="bg-white rounded-2xl border border-navy-200 p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-navy-700">
                      Private Cabin {String.fromCharCode(64 + bayNumber)}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">Lockable 4-Berth Coupe</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 max-w-md">
                    <div className="grid grid-cols-2 gap-2">
                      {[1, 2].map((pos) => {
                        const b = findPos(items, pos)
                        return b ? (
                          <BerthButton
                            key={b.berthId}
                            berth={b}
                            isSelected={selectedSet.has(b.berthId)}
                            onToggle={onToggleBerth}
                          />
                        ) : null
                      })}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {[3, 4].map((pos) => {
                        const b = findPos(items, pos)
                        return b ? (
                          <BerthButton
                            key={b.berthId}
                            berth={b}
                            isSelected={selectedSet.has(b.berthId)}
                            onToggle={onToggleBerth}
                          />
                        ) : null
                      })}
                    </div>
                  </div>
                </div>
              )
            }

            if (classCode === '2A') {
              return (
                <div
                  key={bayNumber}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-navy-700">
                      Bay {bayNumber}
                    </span>
                    <span className="text-[11px] text-slate-400">AC 2 Tier Compartment</span>
                  </div>
                  <div className="grid grid-cols-12 gap-3 items-center">
                    {/* Main 2+2 Facing Berths */}
                    <div className="col-span-12 sm:col-span-7 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        {[1, 2].map((pos) => {
                          const b = findPos(items, pos)
                          return b ? (
                            <BerthButton
                              key={b.berthId}
                              berth={b}
                              isSelected={selectedSet.has(b.berthId)}
                              onToggle={onToggleBerth}
                            />
                          ) : null
                        })}
                      </div>
                      <div className="border-t border-dashed border-slate-200" />
                      <div className="grid grid-cols-2 gap-2">
                        {[3, 4].map((pos) => {
                          const b = findPos(items, pos)
                          return b ? (
                            <BerthButton
                              key={b.berthId}
                              berth={b}
                              isSelected={selectedSet.has(b.berthId)}
                              onToggle={onToggleBerth}
                            />
                          ) : null
                        })}
                      </div>
                    </div>

                    {/* Aisle */}
                    <div className="hidden sm:flex col-span-2 flex-col items-center justify-center h-full">
                      <div className="w-px h-10 bg-slate-200" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 my-1">
                        Aisle
                      </span>
                      <div className="w-px h-10 bg-slate-200" />
                    </div>

                    {/* Side Berths */}
                    <div className="col-span-12 sm:col-span-3 grid grid-cols-2 sm:grid-cols-1 gap-2">
                      {[5, 6].map((pos) => {
                        const b = findPos(items, pos)
                        return b ? (
                          <BerthButton
                            key={b.berthId}
                            berth={b}
                            isSelected={selectedSet.has(b.berthId)}
                            onToggle={onToggleBerth}
                          />
                        ) : null
                      })}
                    </div>
                  </div>
                </div>
              )
            }

            // Default: 3A and SL (8 berths per bay)
            return (
              <div
                key={bayNumber}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-navy-700">
                    Bay {bayNumber}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Main 6-Berth Cabin + Side Berths
                  </span>
                </div>

                <div className="grid grid-cols-12 gap-3 items-center">
                  {/* Main 3+3 Facing Berths */}
                  <div className="col-span-12 sm:col-span-7 space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      {[1, 2, 3].map((pos) => {
                        const b = findPos(items, pos)
                        return b ? (
                          <BerthButton
                            key={b.berthId}
                            berth={b}
                            isSelected={selectedSet.has(b.berthId)}
                            onToggle={onToggleBerth}
                          />
                        ) : null
                      })}
                    </div>
                    <div className="border-t border-dashed border-slate-200" />
                    <div className="grid grid-cols-3 gap-2">
                      {[4, 5, 6].map((pos) => {
                        const b = findPos(items, pos)
                        return b ? (
                          <BerthButton
                            key={b.berthId}
                            berth={b}
                            isSelected={selectedSet.has(b.berthId)}
                            onToggle={onToggleBerth}
                          />
                        ) : null
                      })}
                    </div>
                  </div>

                  {/* Aisle */}
                  <div className="hidden sm:flex col-span-2 flex-col items-center justify-center h-full">
                    <div className="w-px h-10 bg-slate-200" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 my-1">
                      Aisle
                    </span>
                    <div className="w-px h-10 bg-slate-200" />
                  </div>

                  {/* Side Berths */}
                  <div className="col-span-12 sm:col-span-3 grid grid-cols-2 sm:grid-cols-1 gap-2">
                    {[7, 8].map((pos) => {
                      const b = findPos(items, pos)
                      return b ? (
                        <BerthButton
                          key={b.berthId}
                          berth={b}
                          isSelected={selectedSet.has(b.berthId)}
                          onToggle={onToggleBerth}
                        />
                      ) : null
                    })}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
