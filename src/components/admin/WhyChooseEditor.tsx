import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, RotateCcw, Save } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { IconSelect } from '@/components/admin/IconSelect';
import { moveItem, RowControls, Section, TitleField } from '@/components/admin/PageEditorParts';
import {
  DEFAULT_WHY_CHOOSE, WHY_CHOOSE_SETTINGS_KEY, withWhyChooseDefaults, type WhyChooseContent, type WhyChooseItem,
} from '@/lib/whyChoose';
import { queries } from '@/queries';

/** Editor for the dark "Why Choose Mr.Bedmed" section on the home page. */
export function WhyChooseEditor() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [content, setContent] = useState<WhyChooseContent>(DEFAULT_WHY_CHOOSE);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<WhyChooseContent>) => setContent((c) => ({ ...c, ...patch }));
  const setItem = (i: number, patch: Partial<WhyChooseItem>) =>
    set({ items: content.items.map((item, idx) => (idx === i ? { ...item, ...patch } : item)) });

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from('site_settings').select('value').eq('key', WHY_CHOOSE_SETTINGS_KEY).maybeSingle();
      if (!error) setContent(withWhyChooseDefaults(data?.value));
      setStatus(error ? 'error' : 'ready');
    })();
  }, []);

  const save = async () => {
    const clean: WhyChooseContent = {
      ...content,
      eyebrow: content.eyebrow.trim(),
      title: content.title.trim(),
      text: content.text.trim(),
      items: content.items
        .map((item) => ({ icon: item.icon, title: item.title.trim(), description: item.description.trim() }))
        .filter((item) => item.title || item.description),
    };
    setSaving(true);
    const { error } = await supabase
      .from('site_settings')
      .upsert([{ key: WHY_CHOOSE_SETTINGS_KEY, value: clean as unknown as Json }], { onConflict: 'key' });
    setSaving(false);
    if (error) {
      toast.error('Failed to save the section');
      return;
    }
    setContent(clean);
    queryClient.setQueryData(queries.whyChoose().queryKey, clean);
    toast.success('Why Choose Us saved');
  };

  if (status === 'loading') return <Loader2 className="mx-auto h-8 w-8 animate-spin" />;
  if (status === 'error') return <p role="alert">Failed to load this section. Refresh the page to try again.</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Switch id="why_enabled" checked={content.enabled} onCheckedChange={(enabled) => set({ enabled })} />
        <Label htmlFor="why_enabled">Show this section on the home page</Label>
      </div>

      <Section n={1} title="Heading">
        <TitleField id="why_eyebrow" label="Small text above the title" value={content.eyebrow} onChange={(eyebrow) => set({ eyebrow })} />
        <TitleField id="why_title" value={content.title} onChange={(title) => set({ title })} />
        <div className="space-y-2">
          <Label htmlFor="why_text">Intro text</Label>
          <Textarea id="why_text" value={content.text} onChange={(e) => set({ text: e.target.value })} rows={2} />
        </div>
      </Section>

      <Section n={2} title="Cards" hint="Shown three per row on computers.">
        {content.items.map((item, i) => (
          <div key={i} className="space-y-4 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Card {i + 1}</span>
              <RowControls
                index={i}
                count={content.items.length}
                label={`card ${i + 1}`}
                onMove={(dir) => set({ items: moveItem(content.items, i, dir) })}
                onRemove={() => set({ items: content.items.filter((_, idx) => idx !== i) })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`why_icon_${i}`}>Icon</Label>
                <IconSelect id={`why_icon_${i}`} value={item.icon} onChange={(icon) => setItem(i, { icon })} />
              </div>
              <TitleField id={`why_title_${i}`} label="Title" value={item.title} onChange={(title) => setItem(i, { title })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`why_description_${i}`}>Description</Label>
              <Textarea id={`why_description_${i}`} value={item.description} onChange={(e) => setItem(i, { description: e.target.value })} rows={2} />
            </div>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => set({ items: [...content.items, { icon: 'CheckCircle', title: '', description: '' }] })}>
          <Plus className="mr-2 h-4 w-4" /> Add card
        </Button>
      </Section>

      <div className="flex gap-4">
        <Button onClick={save} disabled={saving || !isAdmin}>
          <Save className="mr-2 h-4 w-4" /> {saving ? 'Saving...' : 'Save Why Choose Us'}
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            if (confirm('Replace this section with the original text? This only takes effect when you click Save.')) setContent(DEFAULT_WHY_CHOOSE);
          }}
        >
          <RotateCcw className="mr-2 h-4 w-4" /> Defaults
        </Button>
      </div>
    </div>
  );
}
