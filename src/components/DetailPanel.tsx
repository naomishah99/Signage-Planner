import { useEffect, useState } from "react"
import { Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { cn } from "@/lib/utils"
import { CATS, CHIPS, FMT, LIB, STAGES, STATES, STATUS, zget, zset, zonesFor } from "@/lib/data"
import type { Piece, SignType } from "@/lib/types"
import Pick from "./Pick"
import { Swatch } from "./SignShape"

const PILL = { ink: "bg-[#e6eca6] text-neutral-900", spon: "bg-[#b6d0f5] text-neutral-900", stat: "bg-[#dcdcdc] text-neutral-900" }
const BORDER = { ink: "border-l-[#c9d36a]", spon: "border-l-[#7fa8e8]", stat: "border-l-[#bdbdbd]" }

function F({ id, label, children }: { id?: string; label: string; children: React.ReactNode }) {
  return <div className="mt-4 first:mt-0"><Label htmlFor={id} className="mb-1.5">{label}</Label>{children}</div>
}
const rows = (v: string) => Math.min(6, Math.max(1, v.split("\n").length))

export default function DetailPanel({ piece: p, type: T, onChange, onDelete, onClose, onReset, total, done }: {
  piece: Piece | null; type?: SignType
  onChange(patch: Partial<Piece>): void; onDelete(): void; onClose(): void; onReset(): void
  total: number; done: number
}) {
  const [last, setLast] = useState<{ k: string; s: string | null } | null>(null)
  const [confirm, setConfirm] = useState(false)
  useEffect(() => { setLast(null) }, [p?.id])

  if (!p || !T) {
    return (
      <div className="space-y-3 p-5 text-sm text-muted-foreground">
        <h2 className="text-base font-semibold text-foreground">Select a piece</h2>
        <p>Click any sign on the map or in the list to fill in its faces, content, strategy and considerations.</p>
        <p>Built-in sign types come pre-filled with the faces and content zones from your Content Structure System &mdash; edit anything that differs.</p>
        <p className="border-t pt-3"><b className="text-foreground">{done}</b> of <b className="text-foreground">{total}</b> pieces have notes.</p>
      </div>
    )
  }
  const Z = zonesFor(p.type), cnt = { stat: 0, spon: 0, ink: 0 }
  Z.faces.forEach((f) => f.zones.forEach((z) => cnt[z.fmt]++))
  const set = (patch: Partial<Piece>) => onChange(patch)
  const setZone = (k: string, s: string | null, v: string) => onChange({ zones: zset(p, k, s, v) })
  const insertTile = (v: string) => {
    if (!last) { toast("Click a content field above first, then pick a tile"); return }
    const cur = zget(p, last.k, last.s).replace(/\s+$/, "")
    setZone(last.k, last.s, (cur ? cur + "\n" : "") + v)
  }

  return (
    <div>
      <div className="flex items-center gap-3 border-b px-4 py-3.5">
        <Swatch shape={T.shape} color={T.color} size={28} />
        <div className="min-w-0"><div className="truncate text-xl font-semibold leading-tight tracking-tight">{p.id}</div><div className="text-xs text-muted-foreground">{T.single}</div></div>
        <div className="min-w-0 flex-1" />
        <Badge variant="secondary">{T.kind}</Badge>
        <Button size="icon-sm" variant="ghost" aria-label="Deselect" onClick={onClose}><X /></Button>
      </div>
      <Accordion multiple defaultValue={["basics", "faces", "notes"]} className="[&>*]:rounded-none">
        <AccordionItem value="basics" className="border-b">
          <AccordionTrigger className="px-4 hover:bg-muted/50">Placement</AccordionTrigger>
          <AccordionContent className="px-4 pb-4">
            <F id="fLoc" label="Location name"><Input id="fLoc" placeholder="e.g. Outside Mets–Willets Pt station exit" value={p.loc} onChange={(e) => set({ loc: e.target.value })} /></F>
            <F label="Status"><Pick value={p.status} onChange={(v) => set({ status: v as Piece["status"] })} options={STATUS} ariaLabel="Status" /></F>
            <F label="Fan journey stage"><Pick value={p.stage} onChange={(v) => set({ stage: v })} options={STAGES.map((s) => [s, s])} ariaLabel="Fan journey stage" /></F>
            <F id="fRot" label="Facing / rotation">
              <div className="flex items-center gap-2">
                <Slider id="fRot" className="flex-1" min={0} max={359} value={[p.rot]} aria-label="Rotation" onValueChange={(v) => set({ rot: Array.isArray(v) ? v[0] : (v as number) })} />
                <span className="w-10 text-right text-sm tabular-nums">{p.rot}°</span>
                <Button size="sm" variant="outline" onClick={() => set({ rot: (p.rot + 90) % 360 })}>+90°</Button>
              </div>
            </F>
            <div className="mt-4 flex items-center justify-between gap-2 text-xs text-muted-foreground"><span>Map position: {p.x}, {p.y}</span><Button size="sm" variant="outline" onClick={onReset}>Reset position</Button></div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="faces">
          <AccordionTrigger className="px-4 hover:bg-muted/50">Faces &amp; content</AccordionTrigger>
          <AccordionContent className="px-4 pb-4">
            <div className="mb-2 flex flex-wrap gap-1.5">
              <Badge variant="secondary">{Z.sides}</Badge>
              {(["stat", "spon", "ink"] as const).filter((k) => cnt[k]).map((k) => <Badge key={k} variant="secondary" className={PILL[k]}>{cnt[k]} {FMT[k].toLowerCase()}</Badge>)}
            </div>
            <p className="my-2 text-xs text-muted-foreground">Static and sponsored zones hold across states. Only e-ink zones change between Pre-Game, In-Game, Post-Game and Alert.</p>
            {Z.note && <p className={cn("my-2 text-xs text-muted-foreground", Z.todo && "rounded-lg border border-warning-border bg-warning p-2.5 text-warning-foreground")}>{Z.note}</p>}
            <Label className="mt-3 mb-1.5">Content categories carried</Label>
            <div className="flex flex-wrap gap-1.5">
              {CATS.map((c) => { const on = p.cats.includes(c); return (
                <Button key={c} type="button" size="xs" variant={on ? "default" : "outline"} className="rounded-full" aria-pressed={on}
                  onClick={() => set({ cats: on ? p.cats.filter((x) => x !== c) : [...p.cats, c] })}>{c}</Button>) })}
            </div>
            {Z.faces.map((fc) => (
              <div key={fc.f} className="my-3 overflow-hidden rounded-xl border">
                <div className="bg-muted px-3 py-1.5 text-xs font-semibold">{fc.f}</div>
                {fc.zones.map((z) => (
                  <div key={z.k} className={cn("border-t border-l-4 p-3", BORDER[z.fmt])}>
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
                      <span>{z.n}</span><Badge variant="secondary" className={PILL[z.fmt]}>{FMT[z.fmt]}</Badge>
                      {p.zones[z.k] !== undefined && <span className="ml-auto text-xs font-medium text-primary">edited</span>}
                    </div>
                    {z.fmt === "ink" ? (
                      <div className="grid grid-cols-[64px_minmax(0,1fr)] items-start gap-x-2 gap-y-1.5">
                        {STATES.map((s) => { const v = zget(p, z.k, s[0]); return [
                          <label key={s[0] + "l"} className="pt-2 text-xs text-muted-foreground">{s[1]}</label>,
                          <Textarea key={s[0]} className="min-h-0 px-2.5 py-1.5" rows={rows(v)} placeholder="Tiles shown…" aria-label={`${z.n} — ${s[1]}`} value={v}
                            onFocus={() => setLast({ k: z.k, s: s[0] })} onChange={(e) => setZone(z.k, s[0], e.target.value)} />] })}
                      </div>
                    ) : (
                      <Textarea className="min-h-0 px-2.5 py-1.5" rows={rows(zget(p, z.k))} aria-label={z.n} placeholder={z.fmt === "spon" ? "Partner / sponsor content…" : "Fixed content…"}
                        value={zget(p, z.k)} onFocus={() => setLast({ k: z.k, s: null })} onChange={(e) => setZone(z.k, null, e.target.value)} />
                    )}
                  </div>
                ))}
              </div>
            ))}
            <Button size="sm" variant="outline" className="mt-1" onClick={() => { onChange({ zones: {} }); toast("Faces reset to the content-sheet defaults") }}>Reset faces to defaults</Button>
            <details className="mt-3 rounded-xl border p-3">
              <summary className="cursor-pointer text-sm font-medium">Content tile library<span className="mt-0.5 block text-xs font-normal text-muted-foreground">Click a tile to insert it into the field you last edited.</span></summary>
              {LIB.map(([cat, tiles]) => (
                <div key={cat} className="mt-3"><b className="text-xs font-semibold">{cat}</b>
                  {tiles.map(([name, fmt, items]) => (
                    <div key={name}><div className="mt-1 text-xs text-muted-foreground">{name}</div>
                      <div className="mt-0.5 flex flex-wrap gap-1">{items.map((it) => <button key={it} type="button" onClick={() => insertTile(it)} className={cn("rounded-full px-2 py-0.5 text-xs text-neutral-900 outline-none hover:brightness-95 focus-visible:ring-3 focus-visible:ring-ring/50", PILL[fmt])}>{it}</button>)}</div></div>
                  ))}
                </div>
              ))}
            </details>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="notes">
          <AccordionTrigger className="px-4 hover:bg-muted/50">Strategy &amp; notes</AccordionTrigger>
          <AccordionContent className="px-4 pb-4">
            <F id="fStrat" label="Content strategy"><Textarea id="fStrat" rows={4} placeholder="Overall intent for this sign: what it says, to whom, and when. Anything beyond the default faces above…" value={p.strategy} onChange={(e) => set({ strategy: e.target.value })} /></F>
            <F id="fCopy" label="Sample copy / messaging"><Textarea id="fCopy" rows={3} placeholder="e.g. Gates 4–6 →  |  Rideshare pickup ↓" value={p.copy} onChange={(e) => set({ copy: e.target.value })} /></F>
            <F id="fPlace" label="Placement rationale"><Textarea id="fPlace" rows={3} placeholder="Why here? Decision point, sightline, approach direction…" value={p.placement} onChange={(e) => set({ placement: e.target.value })} /></F>
            <F id="fCons" label="Considerations">
              <Textarea id="fCons" rows={4} placeholder="ADA, sightlines, power, permits, crowd flow, glare…" value={p.considerations} onChange={(e) => set({ considerations: e.target.value })} />
              <div className="mt-2 flex flex-wrap gap-1.5">{CHIPS.map((c) => (
                <Button key={c} type="button" size="xs" variant="outline" className="rounded-full border-dashed text-muted-foreground"
                  onClick={() => set({ considerations: p.considerations + (p.considerations && !p.considerations.endsWith("\n") ? "\n" : "") + "• " + c + ": " })}>+ {c}</Button>))}</div>
            </F>
            <F id="fNotes" label="Notes"><Textarea id="fNotes" rows={3} placeholder="Open questions, owners, links, follow-ups…" value={p.notes} onChange={(e) => set({ notes: e.target.value })} /></F>
            <div className="mt-6 border-t pt-4"><Button variant="destructive-subtle" size="sm" onClick={() => setConfirm(true)}><Trash2 />Delete this piece</Button></div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete {p.id}?</AlertDialogTitle><AlertDialogDescription>This removes the piece and its notes. Other {T.single.toLowerCase()}s will be renumbered to keep the sequence gapless.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={() => { setConfirm(false); onDelete() }}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
