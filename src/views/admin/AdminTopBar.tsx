'use client';

import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Loader2, RotateCcw, Save } from 'lucide-react';
import { toast } from 'sonner';
import AdminLayout from './AdminLayout';
import { Link } from '@/lib/router';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Section, TitleField } from '@/components/admin/PageEditorParts';
import { isValidFooterUrl } from '@/lib/footer';
import { DEFAULT_TOP_BAR, TOP_BAR_SETTINGS_KEY, withTopBarDefaults, type TopBarContent } from '@/lib/topBar';
import { queries } from '@/queries';

export default function AdminTopBar() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [content, setContent] = useState<TopBarContent>(DEFAULT_TOP_BAR);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<TopBarContent>) => setContent((c) => ({ ...c, ...patch }));

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from('site_settings').select('value').eq('key', TOP_BAR_SETTINGS_KEY).maybeSingle();
      if (!error) setContent(withTopBarDefaults(data?.value));
      setStatus(error ? 'error' : 'ready');
    })();
  }, []);

  const save = async () => {
    const clean: TopBarContent = {
      ...content,
      phone_label: content.phone_label.trim(),
      message: content.message.trim(),
      message_url: content.message_url.trim(),
    };
    if (clean.message_url && !isValidFooterUrl(clean.message_url)) {
      toast.error('The message link must start with / or https://');
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from('site_settings')
      .upsert([{ key: TOP_BAR_SETTINGS_KEY, value: clean as unknown as Json }], { onConflict: 'key' });
    setSaving(false);
    if (error) {
      toast.error('Failed to save the top bar');
      return;
    }
    setContent(clean);
    queryClient.setQueryData(queries.topBar().queryKey, clean);
    toast.success('Top bar saved');
  };

  if (status !== 'ready') {
    return (
      <AdminLayout>
        <div className="flex h-64 items-center justify-center">
          {status === 'loading'
            ? <Loader2 className="h-8 w-8 animate-spin" />
            : <p role="alert">Failed to load the top bar. Refresh the page to try again.</p>}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">Top Bar</h1>
            <p className="text-sm text-muted-foreground">The blue strip at the top of every page.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setContent(DEFAULT_TOP_BAR)}><RotateCcw className="mr-2 h-4 w-4" /> Defaults</Button>
            <Button asChild variant="outline">
              <a href="/" target="_blank" rel="noreferrer"><ExternalLink className="mr-2 h-4 w-4" /> View site</a>
            </Button>
            <Button onClick={save} disabled={saving || !isAdmin}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} Save
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Switch id="enabled" checked={content.enabled} onCheckedChange={(enabled) => set({ enabled })} />
          <Label htmlFor="enabled">Show the top bar</Label>
        </div>

        {content.enabled && (
          <>
            <Section n={1} title="Left side: phone number">
              <div className="flex items-center gap-2">
                <Switch id="show_phone" checked={content.show_phone} onCheckedChange={(show_phone) => set({ show_phone })} />
                <Label htmlFor="show_phone">Show phone number</Label>
              </div>
              {content.show_phone && (
                <TitleField id="phone_label" label="Text before the number" value={content.phone_label} onChange={(phone_label) => set({ phone_label })} />
              )}
              <p className="text-xs text-muted-foreground">
                The number itself is set in <Link to="/admin/contact-settings" className="text-primary hover:underline">Contact Info</Link> and is used across the whole site.
              </p>
            </Section>

            <Section n={2} title="Right side: message" hint="Shown on tablets and computers; hidden on phones. Leave the text empty to remove it.">
              <TitleField id="message" label="Text" value={content.message} onChange={(message) => set({ message })} />
              <TitleField id="message_url" label="Link (optional), e.g. /products" value={content.message_url} onChange={(message_url) => set({ message_url })} />
            </Section>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
