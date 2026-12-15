import { useEffect, useRef, useState } from "react"
import { Copy } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { zsummary } from "@/lib/data"
import type { AppState, Piece, SignType } from "@/lib/types"

const numKey = (id: string, order: string[]): [number, number] => { const m = id.match(/^([A-Z]+)-(\d+)/); return m ? [order.indexOf(m[1]) < 0 ? 99 : order.indexOf(m[1]), +m[2]] : [99, 0] }

export default function ExportDialog({ open, onOpenChange, initial, state, types, onLoad }: {
  open: boolean; onOpenChange(o: boolean): void; initial: "json" | "tsv"; state: AppState; types: Record<string, SignType>
  onLoad(pieces: Piece[], customTypes: SignType[]): void
}) {
  const [mode, setMode] = useState(initial)
  const [text, setText] = useState("")
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { if (open) setMode(initial) }, [open, initial])
  useEffect(() => {
    if (!open) return
    setText(mode === "json" ? json() : tsv())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode])

  const json = () => JSON.stringify({ version: 3, pieces: state.pieces, customTypes: state.customTypes, maps: state.maps.map((m) => ({ id: m.id, name: m.name })) }, null, 1)
  const tsv = () => {
    const ids = Object.keys(types).map((k) => types[k].prefix)
    const rows: unknown[][] = [["ID", "Type", "Map", "Status", "Location", "Fan journey stage", "Facing (deg)", "Map x", "Map y", "Content strategy", "Sample copy", "Placement rationale", "Considerations", "Notes", "Content categories", "Faces & content"]]
    state.pieces.slice().sort((a, b) => { const x = numKey(a.id, ids), y = numKey(b.id, ids); return x[0] - y[0] || x[1] - y[1] }).forEach((p) =>
      rows.push([p.id, types[p.type]?.single ?? p.type, state.maps.find((m) => m.id === p.mapId)?.name ?? "", p.status, p.loc, p.stage, p.rot, p.x, p.y, p.strategy, p.copy, p.placement, p.considerations, p.notes, p.cats.join(", "), zsummary(p)]))
    return rows.map((r) => r.map((c) => { const s = String(c).replace(/"/g, '""'); return /[\t\n"]/.test(s) ? `"${s}"` : s }).join("\t")).join("\n")
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); toast("Copied") } catch { ref.current?.select(); toast(document.execCommand("copy") ? "Copied" : "Select the text and copy manually") }
  }
  const load = () => {
    try {
      const o = JSON.parse(text)
      if (!o || !Array.isArray(o.pieces)) throw 0
      const custom: SignType[] = Array.isArray(o.customTypes) ? o.customTypes : []
      const known = new Set([...Object.keys(types).filter((k) => !types[k].custom), ...custom.map((t) => t.id)])
      const clean = o.pieces.filter((p: Piece) => p && known.has(p.type) && typeof p.id === "string" && isFinite(p.x) && isFinite(p.y))
      if (!clean.length) throw 0
      onLoad(clean, custom); onOpenChange(false); toast(`Loaded ${clean.length} pieces`)
    } catch { toast("That doesn't look like exported JSON") }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{mode === "json" ? "Export / Import" : "Summary table"}</DialogTitle>
          <DialogDescription>{mode === "json"
            ? "Copy this JSON and keep it as a backup, or paste JSON here and press “Load pasted JSON” to restore a layout. Uploaded map images are not included — re-upload them on a new browser."
            : "Copy and paste straight into Google Sheets or Excel — one row per sign."}</DialogDescription>
        </DialogHeader>
        <div role="group" aria-label="View" className="inline-flex w-fit gap-1 rounded-lg bg-muted p-1">
          {([["json", "JSON backup"], ["tsv", "Table for Sheets"]] as const).map(([m, label]) => (
            <Button key={m} size="sm" variant={mode === m ? "outline" : "ghost"} aria-pressed={mode === m} className={mode === m ? "shadow-sm" : "text-muted-foreground"} onClick={() => setMode(m)}>{label}</Button>
          ))}
        </div>
        <Textarea ref={ref} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} aria-label={mode === "json" ? "Exported JSON" : "Summary table"} className="h-72 resize-none font-mono text-xs whitespace-pre" />
        <DialogFooter className="sm:justify-between">
          {mode === "json" ? <Button variant="outline" onClick={load}>Load pasted JSON</Button> : <span />}
          <Button onClick={copy}><Copy />Copy to clipboard</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
