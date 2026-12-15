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

const DOT = { approved: "bg-[#2e9e5b]", review: "bg-[#e0a21a]", hold: "bg-[#d0453d]", proposed: "bg-[#c4c8d0]" }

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
    <aside className="overflow-auto border-r bg-background p-3">
      <Accordion multiple defaultValue={["types", "pieces"]}>
        <AccordionItem value="types" className="border-0">
          <AccordionTrigger className="py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Signage types <span className="ml-auto mr-2 font-normal normal-case tracking-normal">{allPieces.length} pieces</span></AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col gap-0.5">
              {order.map((t) => { const T = types[t]; return (
                <div key={t} className={cn("group flex items-center rounded-lg hover:bg-muted", hidden[t] && "opacity-40")}>
                  <button type="button" onClick={() => onToggle(t)} aria-pressed={!hidden[t]} className="flex flex-1 items-center gap-2 px-1.5 py-1.5 text-left">
                    <Swatch shape={T.shape} color={T.color} size={22} />
                    <span className="flex-1 text-[13px] leading-tight">{T.name}<small className="block text-[11px] text-muted-foreground">{T.kind}</small></span>
                    <span className="text-xs tabular-nums text-muted-foreground">{counts[t] || 0}</span>
                  </button>
                  {T.custom && <Button size="icon-xs" variant="ghost" aria-label={`Delete sign type ${T.name}`} className="mr-1 text-muted-foreground hover:text-destructive" onClick={() => setDelType(t)}><Trash2 /></Button>}
                </div>) })}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Click a type to show / hide it on the map. Counts are for <b>{mapName}</b>.</p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="my-3.5 rounded-xl border-2 border-dashed border-[#8fa8d6] bg-gradient-to-b from-[#eef3fc] to-[#f7f9fe] p-2.5">
        <div className="flex items-center gap-2 text-[13px] font-bold text-primary"><span className="grid size-5 place-items-center rounded-full bg-primary text-primary-foreground"><Plus size={14} /></span>Add a piece</div>
        <div className="my-2.5 grid grid-cols-3 gap-1">
          {order.map((t) => { const T = types[t]; return (
            <button key={t} type="button" title={T.single} onClick={() => setAddT(t)} aria-pressed={addT === t}
              className={cn("flex min-w-0 flex-col items-center gap-0.5 rounded-lg border-[1.5px] bg-background px-0.5 pt-1.5 pb-1 text-[10px] text-muted-foreground", addT === t && "border-primary font-semibold text-primary ring-2 ring-primary/20")}>
              <Swatch shape={T.shape} color={T.color} size={20} /><span className="w-full truncate text-center">{SHORT[t] || T.single}</span>
            </button>) })}
          <button type="button" onClick={onNewSign} className="flex flex-col items-center justify-center gap-0.5 rounded-lg border-[1.5px] border-dashed border-primary/60 bg-background px-0.5 pt-1.5 pb-1 text-[10px] font-semibold text-primary hover:bg-primary/5"><Plus size={20} />New sign…</button>
        </div>
        <Button className="w-full" onClick={() => onAdd(addT)}>Add {SHORT[addT] || cur.single} to map</Button>
        <p className="mt-1.5 text-xs text-muted-foreground">Drops at the center of your current view &mdash; drag it into place.</p>
      </div>

      <Accordion multiple defaultValue={["pieces"]}>
        <AccordionItem value="pieces" className="border-0">
          <AccordionTrigger className="py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">All pieces <span className="ml-auto mr-2 font-normal normal-case tracking-normal">{q ? `${list.length} of ${pieces.length}` : pieces.length}</span></AccordionTrigger>
          <AccordionContent>
            <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search id, location, notes…" aria-label="Search pieces" />
            <div className="mt-2 flex flex-col gap-px">
              {list.map((p) => { const T = types[p.type]; return (
                <button key={p.id} type="button" onClick={() => onSelect(p.id)} className={cn("flex items-center gap-2 rounded-md px-1.5 py-1 text-left text-[13px] hover:bg-muted", selected === p.id && "bg-accent")}>
                  {T && <Swatch shape={T.shape} color={T.color} size={16} />}
                  <span className="w-10 font-semibold">{p.id}</span>
                  <span className="flex-1 truncate text-xs text-muted-foreground">{p.loc}</span>
                  {filled(p) && <span className="text-[11px] text-muted-foreground" title="Has notes">✎</span>}
                  <span className={cn("size-[9px] rounded-full", DOT[p.status])} title={p.status} />
                </button>) })}
              {!list.length && <div className="p-1.5 text-[13px] text-muted-foreground">{q ? "No matches." : "No pieces on this map yet."}</div>}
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
