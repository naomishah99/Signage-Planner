import { useRef, useState } from "react"
import { Trash2, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import type { BaseMode, MapDef } from "@/lib/types"
import { Switch } from "@/components/ui/switch"
import Pick from "./Pick"

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange(): void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm whitespace-nowrap">
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />{label}
    </label>
  )
}

export default function MapBar({ maps, mapId, pieceCounts, base, op, labels, locked, hl, onMap, onUpload, onDelete, onBase, onOp, onLabels, onLock, onHl, onResetLayout }: {
  maps: MapDef[]; mapId: string; pieceCounts: Record<string, number>; base: BaseMode; op: number; labels: boolean; locked: boolean; hl: boolean
  onMap(id: string): void; onUpload(f: File): void; onDelete(id: string): void; onBase(b: BaseMode): void; onOp(n: number): void
  onLabels(): void; onLock(): void; onHl(): void; onResetLayout(): void
}) {
  const file = useRef<HTMLInputElement>(null)
  const [confirmDel, setConfirmDel] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const cur = maps.find((m) => m.id === mapId)!
  const n = pieceCounts[mapId] || 0
  const isCad = cur.kind === "cad"
  const card = "flex items-center gap-2 rounded-xl border bg-background p-1.5 shadow-sm"
  return (
    <div className="absolute left-3 top-3 z-10 flex max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-2">
      <div className={card}>
        <Pick value={mapId} onChange={onMap} ariaLabel="Map" size="sm" className="w-44 border-0 shadow-none" options={maps.map((m) => [m.id, m.name])} />
        <input ref={file} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(f); e.target.value = "" }} />
        <Button size="sm" variant="ghost" onClick={() => file.current?.click()}><Upload /> Upload map</Button>
        <Tooltip>
          <TooltipTrigger render={<span />}>
            <Button size="icon-sm" variant="destructive-subtle" disabled={isCad} aria-label="Delete this map" onClick={() => setConfirmDel(true)}><Trash2 /></Button>
          </TooltipTrigger>
          <TooltipContent>{isCad ? "The built-in CAD plan can't be deleted" : "Delete this map"}</TooltipContent>
        </Tooltip>
      </div>
      {isCad && (
        <div className={card + " pl-3"}>
          <span className="text-sm text-muted-foreground">Base</span>
          <Pick value={base} onChange={(v) => onBase(v as BaseMode)} ariaLabel="Base layer" size="sm" className="w-44 border-0 shadow-none" options={[["cad", "CAD plan"], ["street", "Street map"], ["both", "CAD + street overlay"]]} />
          {base === "both" && <Slider className="mr-2 w-24" min={10} max={90} value={[op]} onValueChange={(v) => onOp(Array.isArray(v) ? v[0] : (v as number))} aria-label="Street map opacity" />}
        </div>
      )}
      <div className={card + " gap-4 px-3"}>
        <ToggleRow label="Labels" checked={labels} onChange={onLabels} />
        <ToggleRow label="Lock positions" checked={locked} onChange={onLock} />
        <ToggleRow label="Highlight unfilled" checked={hl} onChange={onHl} />
        <div className="h-5 w-px bg-border" />
        <Button size="sm" variant="destructive-subtle" onClick={() => setConfirmReset(true)}>Reset layout</Button>
      </div>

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

      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset layout?</AlertDialogTitle>
            <AlertDialogDescription>Every piece on this map moves back to its original position and rotation. Notes and content are kept.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => { setConfirmReset(false); onResetLayout() }}>Reset layout</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
