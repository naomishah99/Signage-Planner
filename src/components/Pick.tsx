import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

/** Thin wrapper over shadcn Select: a value + [value,label] options. */
export default function Pick({ value, onChange, options, id, className, ariaLabel, size }: {
  value: string; onChange(v: string): void; options: [string, string][]; id?: string; className?: string; ariaLabel?: string; size?: "sm" | "default"
}) {
  const items = options.map(([value, label]) => ({ value, label }))
  return (
    <Select value={value} items={items} onValueChange={(v) => v != null && onChange(v as string)}>
      <SelectTrigger id={id} aria-label={ariaLabel} size={size} className={className ?? "w-full"}><SelectValue /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {items.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}
