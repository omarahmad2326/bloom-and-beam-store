import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const db = vi.hoisted(() => ({ saved: null as unknown, loadError: null as unknown, upsert: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => {
  const q = {
    select: () => q,
    eq: () => q,
    maybeSingle: async () => ({ data: db.saved ? { value: db.saved } : null, error: db.loadError }),
    upsert: async (rows: unknown) => { db.upsert(rows); return { error: null }; },
  };
  return { supabase: { from: () => q } };
});
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ isAdmin: true }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { ValueProps } from '@/components/home/ValueProps';
import { WhyChooseEditor } from './WhyChooseEditor';
import { DEFAULT_WHY_CHOOSE } from '@/lib/whyChoose';

afterEach(() => { cleanup(); db.saved = null; db.loadError = null; db.upsert.mockClear(); });

const show = (ui: React.ReactNode) => render(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);

describe('Why Choose section', () => {
  it('shows the original cards when nothing has been saved', () => {
    show(<ValueProps />);
    expect(screen.getByRole('heading', { name: 'Healthcare Excellence, Delivered' })).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(6);
  });

  it('shows saved cards, and nothing when switched off', async () => {
    db.saved = { items: [{ icon: 'Truck', title: '90-Day Warranty', description: 'Covered.' }] };
    show(<ValueProps />);
    await screen.findByRole('heading', { name: '90-Day Warranty' });
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1);
    cleanup();
    db.saved = { enabled: false };
    const { container } = show(<ValueProps />);
    await waitFor(() => expect(container.innerHTML).toBe(''));
  });

  it('saves edits and drops empty cards', async () => {
    show(<WhyChooseEditor />);
    const titles = await screen.findAllByLabelText('Title');
    fireEvent.change(titles[0], { target: { value: ' 90-Day Warranty ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add card' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save Why Choose Us' }));
    await waitFor(() => expect(db.upsert).toHaveBeenCalledTimes(1));
    const [row] = db.upsert.mock.calls[0][0];
    expect(row.key).toBe('why_choose');
    expect(row.value.items).toEqual([{ ...DEFAULT_WHY_CHOOSE.items[0], title: '90-Day Warranty' }, ...DEFAULT_WHY_CHOOSE.items.slice(1)]);
  });

  it('does not offer saving when the current content failed to load', async () => {
    db.loadError = { message: 'offline' };
    show(<WhyChooseEditor />);
    await screen.findByRole('alert');
    expect(screen.queryByRole('button', { name: 'Save Why Choose Us' })).toBeNull();
  });
});
