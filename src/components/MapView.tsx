import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react"
import { Plus, Minus, Maximize } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TA, TX, TY, filled } from "@/lib/data"
import { ICONS, inkOn } from "@/lib/icons"
import type { BaseMode, MapDef, Piece, SignType } from "@/lib/types"
import { SHAPE_DIM, shapeStyle } from "./SignShape"

export interface MapHandle {
  center(): { x: number; y: number }
  centerOn(x: number, y: number): void
}
interface Props {
  map: MapDef
  imageUrl?: string
  pieces: Piece[]
  types: Record<string, SignType>
  hidden: Record<string, boolean>
  base: BaseMode
  op: number
  labels: boolean
  locked: boolean
  highlightUnfilled: boolean
  selected: string | null
  onSelect(id: string | null): void
  onMove(id: string, x: number, y: number): void
  onMoveEnd(): void
  onTilesError(): void
}
const TW = 2048

const MapView = forwardRef<MapHandle, Props>(function MapView(props, ref) {
  const { map, pieces, types, hidden, base, op, labels, locked, highlightUnfilled, selected } = props
  const W = map.w, H = map.h
  const vpRef = useRef<HTMLDivElement>(null)
  const [view, setView] = useState({ s: 1, x: 0, y: 0 })
  const [size, setSize] = useState({ w: 800, h: 600 })
  const viewRef = useRef(view); viewRef.current = view
  const propsRef = useRef(props); propsRef.current = props
  const [dragId, setDragId] = useState<string | null>(null)
  const [panning, setPanning] = useState(false)

  const fit = useCallback(() => {
    const r = vpRef.current!.getBoundingClientRect()
    const s = Math.min(r.width / W, r.height / H) * 0.96
    setView({ s, x: (r.width - W * s) / 2, y: (r.height - H * s) / 2 })
  }, [W, H])

  useImperativeHandle(ref, () => ({
    center() { const r = vpRef.current!.getBoundingClientRect(), v = viewRef.current; return { x: Math.round((r.width / 2 - v.x) / v.s), y: Math.round((r.height / 2 - v.y) / v.s) } },
    centerOn(x, y) { const r = vpRef.current!.getBoundingClientRect(); setView((v) => ({ ...v, x: r.width / 2 - x * v.s, y: r.height / 2 - y * v.s })) },
  }), [])

  useLayoutEffect(() => {
    const el = vpRef.current!
    const measure = () => { const r = el.getBoundingClientRect(); setSize({ w: r.width, h: r.height }) }
    measure()
    const ro = new ResizeObserver(() => { measure(); fit() })
    ro.observe(el)
    return () => ro.disconnect()
  }, [fit])
  useEffect(() => { fit() }, [map.id, fit])

  const zoomAt = useCallback((f: number, cx: number, cy: number) => {
    setView((v) => {
      const ns = Math.max(0.05, Math.min(8, v.s * f)); f = ns / v.s
      return { s: ns, x: cx - (cx - v.x) * f, y: cy - (cy - v.y) * f }
    })
  }, [])
  useEffect(() => {
    const el = vpRef.current!
    const onWheel = (e: WheelEvent) => { e.preventDefault(); const r = el.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top) }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [zoomAt])

  /* pointer handling: piece drag, pan, pinch */
  const ptrs = useRef<Record<number, { x: number; y: number }>>({})
  const pinch = useRef<{ d: number; cx: number; cy: number } | null>(null)
  const drag = useRef<null | { mode: "piece" | "pan"; id?: string; sx: number; sy: number; ox: number; oy: number; moved: boolean }>(null)
  const pdist = () => { const k = Object.keys(ptrs.current), a = ptrs.current[+k[0]], b = ptrs.current[+k[1]]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 } }

  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return
    const pe = (e.target as HTMLElement).closest<HTMLElement>("[data-piece]")
    vpRef.current!.setPointerCapture(e.pointerId)
    ptrs.current[e.pointerId] = { x: e.clientX, y: e.clientY }
    const n = Object.keys(ptrs.current).length
    if (n === 2) { drag.current = null; setDragId(null); setPanning(false); pinch.current = pdist(); return }
    if (n > 2) return
    if (pe) {
      const p = propsRef.current.pieces.find((x) => x.id === pe.dataset.piece)!
      drag.current = { mode: "piece", id: p.id, sx: e.clientX, sy: e.clientY, ox: p.x, oy: p.y, moved: false }
      propsRef.current.onSelect(p.id)
    } else {
      const v = viewRef.current
      drag.current = { mode: "pan", sx: e.clientX, sy: e.clientY, ox: v.x, oy: v.y, moved: false }
      setPanning(true)
    }
  }
  const onMovePtr = (e: React.PointerEvent) => {
    if (ptrs.current[e.pointerId]) ptrs.current[e.pointerId] = { x: e.clientX, y: e.clientY }
    if (pinch.current && Object.keys(ptrs.current).length === 2) {
      const n = pdist(), r = vpRef.current!.getBoundingClientRect(), pc = pinch.current
      setView((v) => ({ ...v, x: v.x + n.cx - pc.cx, y: v.y + n.cy - pc.cy }))
      zoomAt(n.d / pc.d, n.cx - r.left, n.cy - r.top); pinch.current = n; return
    }
    const d = drag.current; if (!d) return
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 4) return
    d.moved = true
    if (d.mode === "pan") setView((v) => ({ ...v, x: d.ox + dx, y: d.oy + dy }))
    else if (!propsRef.current.locked) {
      const s = viewRef.current.s
      propsRef.current.onMove(d.id!, Math.round(Math.max(0, Math.min(W, d.ox + dx / s))), Math.round(Math.max(0, Math.min(H, d.oy + dy / s))))
      setDragId(d.id!)
    }
  }
  const onUp = (e: React.PointerEvent) => {
    delete ptrs.current[e.pointerId]
    if (pinch.current) { if (Object.keys(ptrs.current).length < 2) pinch.current = null; return }
    const d = drag.current; if (!d) return
    if (d.mode === "pan" && !d.moved) propsRef.current.onSelect(null)
    if (d.mode === "piece" && d.moved && !propsRef.current.locked) propsRef.current.onMoveEnd()
    setDragId(null); setPanning(false); drag.current = null
  }

  /* tiles (CAD only) */
  const tiles = useMemo(() => {
    if (map.kind !== "cad" || base === "street") return []
    const x0 = -view.x / view.s, y0 = -view.y / view.s, x1 = x0 + size.w / view.s, y1 = y0 + size.h / view.s
    const want = Math.min(2, Math.max(0, Math.ceil(Math.log(Math.max(view.s * (window.devicePixelRatio || 1), 1)) / Math.LN2 - 0.15)))
    const out: { key: string; left: number; top: number; w: number; h: number; z: number }[] = []
    for (const L of want ? [0, want] : [0]) {
      const ts = TW / 2 ** L
      let a = Math.max(0, Math.floor(x0 / ts)), b = Math.min(Math.ceil(W / ts) - 1, Math.floor(x1 / ts))
      let c = Math.max(0, Math.floor(y0 / ts)), d = Math.min(Math.ceil(H / ts) - 1, Math.floor(y1 / ts))
      if (L === 0) { a = 0; c = 0; b = Math.ceil(W / ts) - 1; d = Math.ceil(H / ts) - 1 }
      for (let ty = c; ty <= d; ty++) for (let tx = a; tx <= b; tx++)
        out.push({ key: `${L}/${tx}_${ty}`, left: tx * ts, top: ty * ts, w: Math.min(ts, W - tx * ts), h: Math.min(ts, H - ty * ts), z: L })
    }
    return out
  }, [map.kind, base, view, size, W, H])

  const pf = Math.min(1, Math.max(0.6, view.s * 1.5))
  const mf = Math.max(1, W / 3024)
  const ps = (pf / view.s) * mf
  const BASE = import.meta.env.BASE_URL

  return (
    <div className="absolute inset-0">
      <div ref={vpRef} className={"absolute inset-0 overflow-hidden touch-none " + (panning ? "cursor-grabbing" : "cursor-grab")}
        onPointerDown={onDown} onPointerMove={onMovePtr} onPointerUp={onUp} onPointerCancel={onUp}>
        <div className="absolute left-0 top-0 bg-white shadow-[0_2px_20px_rgba(0,0,0,.18)]"
          style={{ width: W, height: H, transformOrigin: "0 0", transform: `translate(${view.x}px,${view.y}px) scale(${view.s})` }}>
          {map.kind === "cad" && tiles.map((t) => (
            <img key={t.key} src={`${BASE}tiles/${t.key}.png`} alt="" draggable={false} onError={props.onTilesError}
              className="pointer-events-none absolute block max-w-none select-none" style={{ left: t.left, top: t.top, width: t.w, height: t.h, zIndex: t.z }} />
          ))}
          {map.kind === "cad" && base !== "cad" && (
            <img src={`${BASE}street.png`} alt="Street map overlay" draggable={false} className="pointer-events-none absolute block max-w-none select-none"
              style={{ left: TX, top: TY, width: 850 * TA, height: 828 * TA, zIndex: 1, opacity: base === "both" ? op / 100 : 1 }} />
          )}
          {map.kind === "image" && props.imageUrl && (
            <img src={props.imageUrl} alt={map.name} draggable={false} className="pointer-events-none absolute left-0 top-0 block max-w-none select-none" style={{ width: W, height: H }} />
          )}
          {pieces.map((p) => {
            const t = types[p.type]; if (!t || hidden[p.type]) return null
            const [w, h] = SHAPE_DIM[t.shape], sel = selected === p.id
            const Icon = t.icon ? ICONS[t.icon]?.Icon : undefined
            const ink = inkOn(t.color)
            return (
              <div key={p.id} data-piece={p.id} title={p.id + (p.loc ? " — " + p.loc : "")}
                className={"absolute " + (locked ? "cursor-pointer" : "cursor-move") + (highlightUnfilled && filled(p) ? " opacity-25" : "")}
                style={{ left: p.x, top: p.y, width: w, height: h, zIndex: dragId === p.id ? 11 : sel ? 10 : 5, transform: `translate(-50%,-50%) scale(${ps})` }}>
                <span className="absolute -inset-[5px]" />
                <div className="absolute left-1/2 top-1/2" style={{ transform: `translate(-50%,-50%) rotate(${p.rot}deg)`, boxShadow: t.shape === "triangle" ? "none" : dragId === p.id ? "0 5px 12px rgba(0,0,0,.4)" : "0 1px 2px rgba(0,0,0,.35)", ...shapeStyle(t.shape, t.color) }} />
                {Icon && <div className="pointer-events-none absolute inset-0 grid place-items-center" style={{ color: ink }}><Icon size={Math.min(w, h) * 0.7} strokeWidth={2.4} /></div>}
                {labels && !Icon && <div className="pointer-events-none absolute left-1/2 whitespace-nowrap text-[9px] font-bold" style={{ top: t.shape === "triangle" ? "62%" : "50%", transform: "translate(-50%,-50%)", color: ink, textShadow: ink === "#fff" ? "none" : "0 0 2px rgba(255,255,255,.6)" }}>{p.id}</div>}
                {labels && Icon && <div className="pointer-events-none absolute left-1/2 top-full mt-px whitespace-nowrap rounded bg-white/85 px-0.5 text-[8px] font-bold leading-tight text-black" style={{ transform: "translateX(-50%)" }}>{p.id}</div>}
                <span className={"pointer-events-none absolute -right-1 -top-1 z-[2] size-[9px] rounded-full border-[1.5px] border-white " + ({ approved: "bg-status-approved", review: "bg-status-review", hold: "bg-status-hold", proposed: "bg-status-proposed" }[p.status])} />
                {sel && <div className="pointer-events-none absolute -inset-1.5 animate-pulse border-2 border-black" style={{ borderRadius: t.shape === "circle" ? "50%" : 6 }} />}
              </div>
            )
          })}
        </div>
      </div>
      <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-1 rounded-xl border bg-background p-1.5 shadow-sm">
        <Button variant="ghost" size="icon-sm" aria-label="Zoom in" onClick={() => zoomAt(1.3, size.w / 2, size.h / 2)}><Plus /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Zoom out" onClick={() => zoomAt(1 / 1.3, size.w / 2, size.h / 2)}><Minus /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Fit map" onClick={fit}><Maximize /></Button>
      </div>
    </div>
  )
})
export default MapView
