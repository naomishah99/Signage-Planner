import { useRef, useState } from "react"
import { Trash2, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import type { BaseMode, MapDef } from "@/lib/types"
import Pick from "./Pick"

export default function MapBar({ maps, mapId, pieceCounts, base, op, labels, locked, hl, onMap, onUpload, onDelete, onBase, onOp, onLabels, onLock, onHl, onResetLayout }: {
  maps: MapDef[]; mapId: string; pieceCounts: Record<string, number>; base: BaseMode; op: number; labels: boolean; locked: boolean; hl: boolean
  onMap(id: string): void; onUpload(f: File): void; onDelete(id: string): void; onBase(b: BaseMode): void; onOp(n: number): void
  onLabels(): void; onLock(): void; onHl(): void; onResetLayout(): void
}) {
  const file = useRef<HTMLInputElement>(null)
  const [confirmDel, setConfirmDel] = useState(false)
  const [armReset, setArmReset] = useState(false)
  const cur = maps.find((m) => m.id === mapId)!
  const n = pieceCounts[mapId] || 0
  const isCad = cur.kind === "cad"
  return (
    <div className="absolute left-3 top-3 z-10 flex max-w-[calc(100%-5rem)] flex-wrap items-center gap-1.5">
      <div className="flex items-center gap-1 rounded-lg border bg-background p-1 shadow-sm">
        <Pick value={mapId} onChange={onMap} ariaLabel="Map" className="h-7 w-44 border-0 shadow-none" options={maps.map((m) => [m.id, m.name])} />
        <input ref={file} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(f); e.target.value = "" }} />
        <Button size="sm" variant="ghost" onClick={() => file.current?.click()}><Upload /> Upload map</Button>
        <Tooltip>
          <TooltipTrigger render={<span />}>
            <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" disabled={isCad} aria-label="Delete this map" onClick={() => setConfirmDel(true)}><Trash2 /></Button>
          </TooltipTrigger>
          <TooltipContent>{isCad ? "The built-in CAD plan can't be deleted" : "Delete this map"}</TooltipContent>
        </Tooltip>
      </div>
      {isCad && (
        <div className="flex items-center gap-2 rounded-lg border bg-background px-2 py-1 shadow-sm">
          <span className="text-sm text-muted-foreground">Base</span>
          <Pick value={base} onChange={(v) => onBase(v as BaseMode)} ariaLabel="Base layer" className="h-7 w-44 border-0 shadow-none" options={[["cad", "CAD plan"], ["street", "Street map"], ["both", "CAD + street overlay"]]} />
          {base === "both" && <Slider className="w-24" min={10} max={90} value={[op]} onValueChange={(v) => onOp(Array.isArray(v) ? v[0] : (v as number))} aria-label="Street map opacity" />}
        </div>
      )}
      <Button variant={labels ? "secondary" : "outline"} size="sm" className="bg-background shadow-sm" onClick={onLabels}>Labels: {labels ? "on" : "off"}</Button>
      <Button variant={locked ? "secondary" : "outline"} size="sm" className="bg-background shadow-sm" onClick={onLock}>Positions: {locked ? "locked" : "unlocked"}</Button>
      <Button variant={hl ? "secondary" : "outline"} size="sm" className="bg-background shadow-sm" onClick={onHl}>{hl ? "Highlighting unfilled" : "Highlight unfilled"}</Button>
      <Button variant="outline" size="sm" className="bg-background text-destructive shadow-sm" onClick={() => { if (!armReset) { setArmReset(true); setTimeout(() => setArmReset(false), 3000) } else { setArmReset(false); onResetLayout() } }}>{armReset ? "Click again: move all back" : "Reset layout"}</Button>

      <AlertDialog open={confirmDel} onOpenChange={setConfirmDel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{cur.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              The uploaded image will be removed from this browser{n ? <> along with the <b>{n}</b> piece{n > 1 ? "s" : ""} placed on it (and their notes)</> : null}. This can&rsquo;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => { setConfirmDel(false); onDelete(mapId) }}>Delete map</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
