import { useQuery } from '@tanstack/react-query';
import { Phone } from 'lucide-react';
import { telHref, FALLBACK_PHONE } from '@/components/CallButton';
import { useContactInfo } from '@/hooks/useContactInfo';
import { isInternalUrl } from '@/lib/footer';
import { Link } from '@/lib/router';
import { DEFAULT_TOP_BAR } from '@/lib/topBar';
import { cn } from '@/lib/utils';
import { queries } from '@/queries';

/** Blue strip above the header, edited in Dashboard → Top Bar. */
export function TopBar() {
  const { contactInfo } = useContactInfo();
  const { data: bar = DEFAULT_TOP_BAR } = useQuery(queries.topBar());
  const phone = contactInfo.phone?.trim() || FALLBACK_PHONE;
  const message = bar.message.trim();
  const url = bar.message_url.trim();

  if (!bar.enabled || (!bar.show_phone && !message)) return null;

  const linkClass = 'hover:underline underline-offset-2';
  return (
    // The message is hidden on phones, so without the phone number the whole bar is too.
    <div className={cn('bg-primary text-primary-foreground py-2', !bar.show_phone && 'hidden md:block')}>
      <div className="container flex justify-between items-center text-sm">
        {bar.show_phone && (
          <a href={telHref(phone)} className={cn('flex items-center gap-2', linkClass)}>
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>{`${bar.phone_label.trim()} ${phone}`.trim()}</span>
          </a>
        )}
        {message && (
          <div className="hidden md:block ml-auto">
            {!url ? (
              <span>{message}</span>
            ) : isInternalUrl(url) ? (
              <Link to={url} className={linkClass}>{message}</Link>
            ) : (
              <a href={url} className={linkClass}>{message}</a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
