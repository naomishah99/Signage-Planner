import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { BUILTIN_TYPES, CAD_ID, blank, filled } from "@/lib/data"
import { CAD_MAP, deleteMapImage, getMapImage, initialState, normalize, putMapImage, saveState } from "@/lib/storage"
import type { AppState, MapDef, Piece, SignType } from "@/lib/types"
import CustomSignDialog from "@/components/CustomSignDialog"
import DetailPanel from "@/components/DetailPanel"
import ExportDialog from "@/components/ExportDialog"
import LeftPanel from "@/components/LeftPanel"
import MapBar from "@/components/MapBar"
import MapView, { type MapHandle } from "@/components/MapView"

const MAX_DIM = 8000

function loadImage(file: File): Promise<{ w: number; h: number }> {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image()
    im.onload = () => { res({ w: im.naturalWidth || 1600, h: im.naturalHeight || 1200 }); URL.revokeObjectURL(url) }
    im.onerror = () => { rej(new Error("bad image")); URL.revokeObjectURL(url) }
    im.src = url
  })
}

export default function App() {
  const [st, setSt] = useState<AppState>(initialState)
  const [selected, setSelected] = useState<string | null>(null)
  const [hl, setHl] = useState(false)
  const [newSign, setNewSign] = useState(false)
  const [exp, setExp] = useState<{ open: boolean; mode: "json" | "tsv" }>({ open: false, mode: "json" })
  const [tilesErr, setTilesErr] = useState(false)
  const [imageUrl, setImageUrl] = useState<string>()
  const mapRef = useRef<MapHandle>(null)

  // debounced persistence
  useEffect(() => { const t = setTimeout(() => saveState(st), 200); return () => clearTimeout(t) }, [st])

  const types = useMemo(() => Object.fromEntries([...BUILTIN_TYPES, ...st.customTypes].map((t) => [t.id, t])) as Record<string, SignType>, [st.customTypes])
  const order = useMemo(() => [...BUILTIN_TYPES, ...st.customTypes].map((t) => t.id), [st.customTypes])
  const map = st.maps.find((m) => m.id === st.mapId) || CAD_MAP
  const mapPieces = useMemo(() => st.pieces.filter((p) => p.mapId === map.id), [st.pieces, map.id])
  const counts = useMemo(() => { const c: Record<string, number> = {}; mapPieces.forEach((p) => (c[p.type] = (c[p.type] || 0) + 1)); return c }, [mapPieces])
  const pieceCounts = useMemo(() => { const c: Record<string, number> = {}; st.pieces.forEach((p) => (c[p.mapId] = (c[p.mapId] || 0) + 1)); return c }, [st.pieces])
  const sel = st.pieces.find((p) => p.id === selected && p.mapId === map.id) || null

  // load the uploaded image for the current map
  useEffect(() => {
    setImageUrl(undefined)
    if (map.kind !== "image") return
    let url: string | undefined, dead = false
    getMapImage(map.id).then((b) => {
      if (dead) return
      if (!b) { toast.error(`The image for "${map.name}" is missing from this browser. Delete the map and upload it again.`); return }
      url = URL.createObjectURL(b); setImageUrl(url)
    })
    return () => { dead = true; if (url) URL.revokeObjectURL(url) }
  }, [map.id, map.kind, map.name])

  const patch = useCallback((p: Partial<AppState>) => setSt((s) => ({ ...s, ...p })), [])
  const updatePiece = useCallback((id: string, u: Partial<Piece>) => setSt((s) => ({ ...s, pieces: s.pieces.map((p) => (p.id === id ? { ...p, ...u } : p)) })), [])

  const renumber = (pieces: Piece[], type: string, prefix: string) => {
    const same = pieces.filter((p) => p.type === type).sort((a, b) => +a.id.split("-").pop()! - +b.id.split("-").pop()!)
    const m = new Map(same.map((p, i) => [p, prefix + "-" + (i + 1)]))
    return { pieces: pieces.map((p) => (m.has(p) ? { ...p, id: m.get(p)! } : p)), changed: same.filter((p) => m.get(p) !== p.id).length }
  }

  const addPiece = (typeId: string, extra?: SignType) => {
    const T = extra || types[typeId], c = mapRef.current?.center() ?? { x: map.w / 2, y: map.h / 2 }
    let n = 0
    st.pieces.forEach((p) => { if (p.type === T.id) n = Math.max(n, +p.id.split("-").pop()!) })
    const id = T.prefix + "-" + (n + 1)
    setSt((s) => ({
      ...s,
      customTypes: extra && !s.customTypes.some((t) => t.id === extra.id) ? [...s.customTypes, extra] : s.customTypes,
      pieces: [...s.pieces, blank(id, T.id, s.mapId, c.x, c.y, 0)],
      hidden: { ...s.hidden, [T.id]: false },
    }))
    setSelected(id)
    toast(`${id} added at map center — drag it into place`)
  }

  const deletePiece = () => {
    if (!sel) return
    const T = types[sel.type], gone = sel.id
    const r = renumber(st.pieces.filter((p) => p !== sel), sel.type, T.prefix)
    patch({ pieces: r.pieces }); setSelected(null)
    toast(`Deleted ${gone}` + (r.changed ? ` · ${r.changed} renumbered` : ""))
  }

  const uploadMap = async (file: File) => {
    if (!file.type.startsWith("image/")) { toast.error("Please choose an image file (PNG, JPG, WebP, GIF or SVG)."); return }
    try {
      let { w, h } = await loadImage(file)
      const k = Math.min(1, MAX_DIM / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k)
      const id = "map-" + Date.now().toString(36)
      await putMapImage(id, file)
      const base = file.name.replace(/\.[^.]+$/, "") || "Uploaded map"
      const name = st.maps.some((m) => m.name === base) ? base + " (2)" : base
      const m: MapDef = { id, name, kind: "image", w, h }
      setSt((s) => ({ ...s, maps: [...s.maps, m], mapId: id })); setSelected(null)
      toast.success(`Uploaded “${name}”`)
    } catch { toast.error("Couldn't read that image. Try a PNG or JPG.") }
  }

  const deleteMap = async (id: string) => {
    if (id === CAD_ID) return
    const m = st.maps.find((x) => x.id === id); if (!m) return
    await deleteMapImage(id).catch(() => {})
    setSt((s) => ({ ...s, maps: s.maps.filter((x) => x.id !== id), pieces: s.pieces.filter((p) => p.mapId !== id), mapId: s.mapId === id ? CAD_ID : s.mapId }))
    setSelected(null); toast(`Deleted map “${m.name}”`)
  }

  // arrow-key nudge / escape
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (!sel) return
      const t = (e.target as HTMLElement).tagName; if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || (e.target as HTMLElement).isContentEditable) return
      if (e.key === "Escape") { setSelected(null); return }
      const step = e.shiftKey ? 10 : 2
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key as string]
      if (!d) return
      e.preventDefault(); if (st.locked) return
      updatePiece(sel.id, { x: sel.x + d[0], y: sel.y + d[1] })
    }
    document.addEventListener("keydown", h)
    return () => document.removeEventListener("keydown", h)
  }, [sel, st.locked, updatePiece])

  const select = (id: string) => {
    setSelected(id); const p = st.pieces.find((x) => x.id === id)
    if (p) mapRef.current?.centerOn(p.x, p.y)
  }

  return (
    <TooltipProvider>
      <div className="grid h-screen grid-cols-[260px_minmax(0,1fr)_340px] grid-rows-[auto_minmax(0,1fr)] bg-canvas text-sm text-foreground max-[980px]:block max-[980px]:h-auto">
        <header className="col-span-full flex items-center gap-3 border-b bg-background px-5 py-3">
          <div>
            <h1 className="text-base font-semibold leading-snug tracking-tight">Citi Field Wayfinding &amp; Signage Planner</h1>
            <div className="text-xs text-muted-foreground max-[980px]:hidden">Drag pieces to reposition · click a piece to add notes and strategy · auto-saved in this browser</div>
          </div>
          <div className="flex-1" />
          <Button variant="outline" onClick={() => setExp({ open: true, mode: "tsv" })}>Summary table</Button>
          <Button variant="outline" onClick={() => setExp({ open: true, mode: "json" })}>Export / Import</Button>
        </header>

        <LeftPanel types={types} order={order} counts={counts} allPieces={st.pieces} pieces={mapPieces} hidden={st.hidden} selected={sel?.id ?? null} mapName={map.name}
          onToggle={(t) => patch({ hidden: { ...st.hidden, [t]: !st.hidden[t] } })} onSelect={select} onAdd={(t) => addPiece(t)} onNewSign={() => setNewSign(true)}
          onDeleteType={(t) => { setSt((s) => ({ ...s, customTypes: s.customTypes.filter((x) => x.id !== t), pieces: s.pieces.filter((p) => p.type !== t) })); setSelected(null) }} />

        <main className="relative min-h-0 min-w-0 bg-canvas-map max-[980px]:h-[62vh]">
          <MapView ref={mapRef} map={map} imageUrl={imageUrl} pieces={mapPieces} types={types} hidden={st.hidden} base={st.base} op={st.op}
            labels={st.labels} locked={st.locked} highlightUnfilled={hl} selected={sel?.id ?? null}
            onSelect={setSelected} onMove={(id, x, y) => updatePiece(id, { x, y })} onMoveEnd={() => {}} onTilesError={() => setTilesErr(true)} />
          <MapBar maps={st.maps} mapId={map.id} pieceCounts={pieceCounts} base={st.base} op={st.op} labels={st.labels} locked={st.locked} hl={hl}
            onMap={(id) => { patch({ mapId: id }); setSelected(null) }} onUpload={uploadMap} onDelete={deleteMap}
            onBase={(b) => patch({ base: b })} onOp={(n) => patch({ op: n })} onLabels={() => patch({ labels: !st.labels })} onLock={() => patch({ locked: !st.locked })} onHl={() => setHl(!hl)}
            onResetLayout={() => { setSt((s) => ({ ...s, pieces: s.pieces.map((p) => (p.mapId === s.mapId ? { ...p, x: p.ox, y: p.oy, rot: p.orot } : p)) })); toast("Pieces on this map returned to their original positions (notes kept)") }} />
          {tilesErr && map.kind === "cad" && <div className="absolute inset-x-3 top-28 z-10 rounded-xl border border-warning-border bg-warning px-3.5 py-2.5 text-sm text-warning-foreground shadow-sm">The CAD map images didn&rsquo;t load. Check your connection and reload the page.</div>}
          <div className="absolute bottom-3 left-3 z-10 max-w-[60%] rounded-xl border bg-background px-3 py-2 text-xs text-muted-foreground shadow-sm">Scroll to zoom · drag empty map to pan · arrow keys nudge the selected piece (Shift = bigger steps)</div>
        </main>

        <aside className="overflow-auto border-l bg-background max-[980px]:border-t max-[980px]:border-l-0">
          <DetailPanel piece={sel} type={sel ? types[sel.type] : undefined} total={mapPieces.length} done={mapPieces.filter(filled).length}
            onChange={(u) => sel && updatePiece(sel.id, u)} onDelete={deletePiece} onClose={() => setSelected(null)}
            onReset={() => sel && updatePiece(sel.id, { x: sel.ox, y: sel.oy, rot: sel.orot })} />
        </aside>
      </div>

      <CustomSignDialog open={newSign} onOpenChange={setNewSign} existing={[...BUILTIN_TYPES, ...st.customTypes]} onCreate={(t) => { setNewSign(false); addPiece(t.id, t) }} />
      <ExportDialog open={exp.open} onOpenChange={(o) => setExp((e) => ({ ...e, open: o }))} initial={exp.mode} state={st} types={types}
        onLoad={(pieces, custom) => { setSt((s) => normalize({ ...s, pieces: pieces.map((p) => ({ ...blank(p.id, p.type, CAD_ID, p.x, p.y, p.rot), ...p })), customTypes: custom.length ? custom : s.customTypes })); setSelected(null) }} />
      <Toaster position="bottom-center" />
    </TooltipProvider>
  )
}
