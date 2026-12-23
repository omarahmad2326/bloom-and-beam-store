export interface WhyChooseItem {
  icon: string;
  title: string;
  description: string;
}

export interface WhyChooseContent {
  enabled: boolean;
  eyebrow: string;
  title: string;
  text: string;
  items: WhyChooseItem[];
}

export const WHY_CHOOSE_SETTINGS_KEY = 'why_choose';

/** Defaults reproduce the section as it was hard-coded, so nothing changes until an admin edits it. */
export const DEFAULT_WHY_CHOOSE: WhyChooseContent = {
  enabled: true,
  eyebrow: 'Why Choose Mr.Bedmed',
  title: 'Healthcare Excellence, Delivered',
  text: "We're committed to providing the highest quality medical equipment backed by exceptional service and support.",
  items: [
    { icon: 'Shield', title: '5-Year Warranty', description: 'Comprehensive coverage on all products with extended protection plans available.' },
    { icon: 'Award', title: 'FDA Certified', description: 'All equipment meets strict FDA regulations and healthcare industry standards.' },
    { icon: 'Headphones', title: '24/7 Support', description: 'Round-the-clock technical support and customer service for urgent needs.' },
    { icon: 'Truck', title: 'Fast Delivery', description: 'Free shipping on orders over $1,000 with expedited options available.' },
    { icon: 'Wrench', title: 'Expert Installation', description: 'Professional installation services by certified technicians nationwide.' },
    { icon: 'FileCheck', title: 'Compliance Ready', description: 'Documentation and certifications included for hospital accreditation.' },
  ],
};

export function withWhyChooseDefaults(saved: unknown): WhyChooseContent {
  const value = (saved && typeof saved === 'object' ? saved : {}) as Partial<WhyChooseContent>;
  return { ...DEFAULT_WHY_CHOOSE, ...value };
}
