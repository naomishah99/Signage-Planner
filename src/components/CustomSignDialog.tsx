import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { COLORS, ICONS, SHAPES, inkOn } from "@/lib/icons"
import { cn } from "@/lib/utils"

const OPT = "grid place-items-center rounded-lg border bg-background outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
const OPT_ON = "border-primary bg-primary/5 ring-1 ring-primary"
import type { Shape, SignType } from "@/lib/types"
import { SHAPE_DIM, shapeStyle, Swatch } from "./SignShape"

export default function CustomSignDialog({ open, onOpenChange, existing, onCreate }: {
  open: boolean; onOpenChange(o: boolean): void; existing: SignType[]; onCreate(t: SignType): void
}) {
  const [name, setName] = useState(""), [tag, setTag] = useState(""), [shape, setShape] = useState<Shape>("square")
  const [icon, setIcon] = useState<string>("arrowRight"), [color, setColor] = useState(COLORS[5])
  useEffect(() => { if (open) { setName(""); setTag(""); setShape("square"); setIcon("arrowRight"); setColor(COLORS[5]) } }, [open])

  const prefix = tag.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4)
  const clash = !!prefix && existing.some((t) => t.prefix === prefix)
  const valid = name.trim().length > 0 && prefix.length > 0 && !clash
  const Icon = icon ? ICONS[icon]?.Icon : undefined
  const [w, h] = SHAPE_DIM[shape], k = 64 / Math.max(w, h)

  const submit = () => {
    if (!valid) return
    const n = name.trim()
    onCreate({ id: "X-" + prefix, name: n, single: n, kind: "Custom", prefix, color, shape, icon: icon || undefined, custom: true })
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>New sign type</DialogTitle><DialogDescription>Design a sign that isn&rsquo;t in the standard set, then drop it on the map.</DialogDescription></DialogHeader>
        <form id="newSign" className="grid gap-4" onSubmit={(e) => { e.preventDefault(); submit() }}>
          <div className="flex items-center gap-4">
            <div className="grid size-24 shrink-0 place-items-center rounded-xl border bg-muted/40" aria-label="Preview">
              <div className="relative grid place-items-center" style={shapeStyle(shape, color, k)}>
                {Icon && <Icon size={Math.min(w, h) * k * 0.62} strokeWidth={2.4} color={inkOn(color)} />}
              </div>
            </div>
            <div className="grid min-w-0 flex-1 gap-3">
              <div className="grid gap-1.5"><Label htmlFor="sName">Name</Label><Input id="sName" value={name} placeholder="e.g. Gate marker" onChange={(e) => setName(e.target.value)} autoFocus /></div>
              <div className="grid gap-1.5"><Label htmlFor="sTag">Tag <span className="font-normal text-muted-foreground">(1–4 letters, used in IDs)</span></Label>
                <Input id="sTag" value={tag} placeholder="e.g. GM" maxLength={6} onChange={(e) => setTag(e.target.value)} aria-invalid={clash} />
                {clash ? <span className="text-xs text-destructive">&ldquo;{prefix}&rdquo; is already used by another sign type.</span>
                  : prefix && <span className="text-xs text-muted-foreground">Pieces will be numbered {prefix}-1, {prefix}-2…</span>}</div>
            </div>
          </div>
          <div className="grid gap-2"><Label>Shape</Label>
            <div className="flex flex-wrap gap-1.5">{SHAPES.map((s) => (
              <button key={s.id} type="button" title={s.label} aria-label={s.label} aria-pressed={shape === s.id} onClick={() => setShape(s.id as Shape)}
                className={cn(OPT, "size-10", shape === s.id && OPT_ON)}><Swatch shape={s.id as Shape} color={color} size={22} /></button>))}</div></div>
          <div className="grid gap-2"><Label>Symbol</Label>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" aria-pressed={icon === ""} onClick={() => setIcon("")} className={cn(OPT, "h-10 px-3 text-sm", icon === "" && OPT_ON)}>None</button>
              {Object.entries(ICONS).map(([id, { label, Icon: I }]) => (
                <button key={id} type="button" title={label} aria-label={label} aria-pressed={icon === id} onClick={() => setIcon(id)}
                  className={cn(OPT, "size-10", icon === id && OPT_ON)}><I size={18} /></button>))}
            </div></div>
          <div className="grid gap-2"><Label>Colour</Label>
            <div className="flex flex-wrap items-center gap-1.5">
              {COLORS.map((c) => <button key={c} type="button" aria-label={c} aria-pressed={color === c} onClick={() => setColor(c)} className={cn("size-8 rounded-full border-2 border-background ring-1 ring-border outline-none transition-shadow focus-visible:ring-3 focus-visible:ring-ring/50", color === c && "ring-2 ring-primary")} style={{ background: c }} />)}
              <label className="ml-1 flex items-center gap-2 text-sm text-muted-foreground">Custom <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="size-8 cursor-pointer rounded-lg border bg-transparent p-0.5" /></label>
            </div></div>
        </form>
        <DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button type="submit" form="newSign" disabled={!valid}>Create &amp; add to map</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
