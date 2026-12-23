export interface TopBarContent {
  enabled: boolean;
  show_phone: boolean;
  phone_label: string;
  message: string;
  message_url: string;
}

export const TOP_BAR_SETTINGS_KEY = 'top_bar';

/** Defaults reproduce the bar as it was hard-coded, so nothing changes until an admin edits it. */
export const DEFAULT_TOP_BAR: TopBarContent = {
  enabled: true,
  show_phone: true,
  phone_label: 'Call Us:',
  message: 'Free Shipping on Orders Over $1,000',
  message_url: '',
};

export function withTopBarDefaults(saved: unknown): TopBarContent {
  const value = (saved && typeof saved === 'object' ? saved : {}) as Partial<TopBarContent>;
  return { ...DEFAULT_TOP_BAR, ...value };
}
