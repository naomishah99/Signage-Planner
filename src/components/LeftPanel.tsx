import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { SHORT, filled } from "@/lib/data"
import { cn } from "@/lib/utils"
import type { Piece, SignType } from "@/lib/types"
import { Swatch } from "./SignShape"

const DOT = { approved: "bg-status-approved", review: "bg-status-review", hold: "bg-status-hold", proposed: "bg-status-proposed" }
const EYEBROW = "py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
const COUNT = "ml-auto mr-2 font-normal normal-case tracking-normal tabular-nums"

export default function LeftPanel({ types, order, counts, allPieces, pieces, hidden, selected, onToggle, onSelect, onAdd, onNewSign, onDeleteType, mapName }: {
  types: Record<string, SignType>; order: string[]; counts: Record<string, number>; allPieces: Piece[]; pieces: Piece[]
  hidden: Record<string, boolean>; selected: string | null; mapName: string
  onToggle(t: string): void; onSelect(id: string): void; onAdd(t: string): void; onNewSign(): void; onDeleteType(t: string): void
}) {
  const [addT, setAddT] = useState("T"), [q, setQ] = useState(""), [delType, setDelType] = useState<string | null>(null)
  const cur = types[addT] || types.T
  const ql = q.toLowerCase()
  const list = pieces.filter((p) => !ql || (p.id + " " + p.loc + " " + p.strategy + " " + p.notes + " " + p.placement + " " + p.considerations + " " + p.copy).toLowerCase().includes(ql))
    .sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type) || (+a.id.split("-")[1] - +b.id.split("-")[1]))
  return (
    <aside className="overflow-auto border-r bg-background p-4">
      <Accordion multiple defaultValue={["types", "pieces"]}>
        <AccordionItem value="types" className="border-0">
          <AccordionTrigger className={EYEBROW}>Signage types <span className={COUNT}>{allPieces.length} pieces</span></AccordionTrigger>
          <AccordionContent className="pb-0">
            <div className="flex flex-col gap-0.5">
              {order.map((t) => { const T = types[t]; return (
                <div key={t} className={cn("group flex items-center rounded-lg hover:bg-muted", hidden[t] && "opacity-50")}>
                  <button type="button" onClick={() => onToggle(t)} aria-pressed={!hidden[t]} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                    <Swatch shape={T.shape} color={T.color} size={22} />
                    <span className="min-w-0 flex-1 text-sm leading-tight"><span className="block truncate">{T.name}</span><span className="block truncate text-xs text-muted-foreground">{T.kind}</span></span>
                    <span className="pr-1 text-xs tabular-nums text-muted-foreground">{counts[t] || 0}</span>
                  </button>
                  {T.custom && <Button size="icon-xs" variant="destructive-subtle" aria-label={`Delete sign type ${T.name}`} className="mr-1.5" onClick={() => setDelType(t)}><Trash2 /></Button>}
                </div>) })}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Click a type to show / hide it on the map. Counts are for <b>{mapName}</b>.</p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <section className="my-4 rounded-xl border bg-card p-3 shadow-sm">
        <h2 className="text-sm font-semibold">Add a piece</h2>
        <div className="my-3 grid grid-cols-3 gap-1">
          {order.map((t) => { const T = types[t]; return (
            <button key={t} type="button" title={T.single} onClick={() => setAddT(t)} aria-pressed={addT === t}
              className={cn("flex min-w-0 flex-col items-center gap-1 rounded-lg border bg-background px-0.5 py-2 text-xs text-muted-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50", addT === t && "border-primary bg-primary/5 font-medium text-primary ring-1 ring-primary")}>
              <Swatch shape={T.shape} color={T.color} size={22} /><span className="w-full truncate text-center">{SHORT[t] || T.single}</span>
            </button>) })}
          <button type="button" onClick={onNewSign} className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg border border-dashed bg-background px-0.5 py-2 text-xs font-medium text-muted-foreground outline-none transition-colors hover:border-primary hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"><Plus className="size-[22px]" /><span className="w-full truncate text-center">New sign</span></button>
        </div>
        <Button className="w-full" onClick={() => onAdd(addT)}><Plus />Add {SHORT[addT] || cur.single} to map</Button>
        <p className="mt-2 text-xs text-muted-foreground">Drops at the center of your current view &mdash; drag it into place.</p>
      </section>

      <Accordion multiple defaultValue={["pieces"]}>
        <AccordionItem value="pieces" className="border-0">
          <AccordionTrigger className={EYEBROW}>All pieces <span className={COUNT}>{q ? `${list.length} of ${pieces.length}` : pieces.length}</span></AccordionTrigger>
          <AccordionContent className="pb-0">
            <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search id, location, notes…" aria-label="Search pieces" />
            <div className="mt-2 flex flex-col gap-0.5">
              {list.map((p) => { const T = types[p.type]; return (
                <button key={p.id} type="button" onClick={() => onSelect(p.id)} className={cn("flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50", selected === p.id && "bg-primary/10 hover:bg-primary/10")}>
                  {T && <Swatch shape={T.shape} color={T.color} size={16} />}
                  <span className="w-11 shrink-0 font-semibold">{p.id}</span>
                  <span className="flex-1 truncate text-xs text-muted-foreground">{p.loc}</span>
                  {filled(p) && <span className="text-xs text-muted-foreground" title="Has notes">✎</span>}
                  <span className={cn("size-2.5 shrink-0 rounded-full", DOT[p.status])} title={p.status} />
                </button>) })}
              {!list.length && <div className="px-2 py-1.5 text-sm text-muted-foreground">{q ? "No matches." : "No pieces on this map yet."}</div>}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <AlertDialog open={!!delType} onOpenChange={(o) => !o && setDelType(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete sign type &ldquo;{delType && types[delType]?.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>{(() => { const n = delType ? allPieces.filter((p) => p.type === delType).length : 0; return n ? `This also removes its ${n} piece${n > 1 ? "s" : ""} from every map.` : "No pieces use it yet." })()}</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={() => { if (delType) onDeleteType(delType); setDelType(null) }}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  )
}
