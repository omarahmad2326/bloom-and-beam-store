import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));

import { TopBar } from './TopBar';
import { queries } from '@/queries';
import { defaultContactInfo } from '@/lib/contactInfo';
import { withTopBarDefaults } from '@/lib/topBar';

afterEach(cleanup);

const renderBar = (saved: unknown) => {
  const qc = new QueryClient();
  qc.setQueryData(queries.contactInfo().queryKey, { ...defaultContactInfo, phone: '+1 469 767 8853' });
  qc.setQueryData(queries.topBar().queryKey, withTopBarDefaults(saved));
  return render(<QueryClientProvider client={qc}><MemoryRouter><TopBar /></MemoryRouter></QueryClientProvider>);
};

describe('TopBar (Dashboard → Top Bar)', () => {
  it('shows the original content when nothing has been saved', () => {
    renderBar(null);
    expect(screen.getByRole('link', { name: 'Call Us: +1 469 767 8853' }).getAttribute('href')).toBe('tel:+14697678853');
    expect(screen.getByText('Free Shipping on Orders Over $1,000')).toBeTruthy();
  });

  it('uses the saved text and link', () => {
    renderBar({ phone_label: 'Sales:', message: 'Holiday sale', message_url: '/products' });
    expect(screen.getByRole('link', { name: 'Sales: +1 469 767 8853' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Holiday sale' }).getAttribute('href')).toBe('/products');
  });

  it('renders nothing when switched off or empty', () => {
    expect(renderBar({ enabled: false }).container.innerHTML).toBe('');
    expect(renderBar({ show_phone: false, message: '' }).container.innerHTML).toBe('');
  });
});
