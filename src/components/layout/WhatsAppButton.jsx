import { MessageCircle } from 'lucide-react';
import { SITE } from '../../data/site';
import { useSiteContent } from '../../context/ContentContext';
import { safeExternalUrl } from '../../utils/urls';

/**
 * Single floating WhatsApp action button anchored bottom-right inside a landmark.
 */
export function WhatsAppButton() {
  const { content } = useSiteContent();
  return (
    <aside aria-label="Quick contact">
      <a
        href={safeExternalUrl(content.contactWhatsappUrl) || SITE.whatsappChatUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with Devex Solutions"
        title="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-30 inline-flex items-center justify-center w-11 h-11 rounded-button bg-ink text-white border border-white/25 shadow-[0_4px_14px_rgba(10,19,36,0.22)] transition-[background-color,border-color,transform] duration-ui hover:bg-accent hover:border-accent hover:-translate-y-0.5"
      >
        <MessageCircle size={20} aria-hidden="true" />
      </a>
    </aside>
  );
}
