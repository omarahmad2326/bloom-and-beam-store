import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { HOME_ICONS } from '@/lib/homeIcons';

export function IconSelect({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    // Unknown saved names show as a shield on the site, so show the same here.
    <Select value={HOME_ICONS[value] ? value : 'Shield'} onValueChange={onChange}>
      <SelectTrigger id={id}><SelectValue /></SelectTrigger>
      <SelectContent>
        {Object.entries(HOME_ICONS).map(([name, { label, icon: Icon }]) => (
          <SelectItem key={name} value={name}>
            <span className="flex items-center gap-2"><Icon className="h-4 w-4 text-primary" aria-hidden="true" /> {label}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
