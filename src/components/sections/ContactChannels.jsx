import { Facebook, Github, Linkedin, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SITE } from '../../data/site';
import { safeEmailAddress, safeExternalUrl, safeTelephoneHref } from '../../utils/urls';

export function ContactChannels({ content = {} }) {
  const email = safeEmailAddress(content.contactEmail) || SITE.email;
  const phone = content.contactPhone || SITE.phone;
  const phoneHref = safeTelephoneHref(content.contactPhoneHref) || SITE.phoneHref;
  const socials = [
    { label: 'Devex Solutions on Facebook', href: safeExternalUrl(content.contactFacebook) || SITE.socials.facebook, icon: Facebook },
    { label: 'Devex Solutions on LinkedIn', href: safeExternalUrl(content.contactLinkedin) || SITE.socials.linkedin, icon: Linkedin },
    { label: 'Devex Solutions on GitHub', href: safeExternalUrl(content.contactGithub) || SITE.socials.github, icon: Github },
  ];
  return <div className="space-y-6 text-left">
    <div className="space-y-4">
      <div className="flex items-start gap-3"><Mail size={20} className="mt-0.5 shrink-0 text-[#7cb3ff]" aria-hidden="true" />
        <div className="min-w-0"><p className="font-mono text-xs uppercase tracking-wider text-white/75">Email</p>
          <a href={`mailto:${email}`} className="inline-flex min-h-[44px] items-center break-all text-base font-medium text-white hover:text-[#7cb3ff]">{email}</a></div>
      </div>
      <div className="flex items-start gap-3"><Phone size={20} className="mt-0.5 shrink-0 text-[#7cb3ff]" aria-hidden="true" />
        <div><p className="font-mono text-xs uppercase tracking-wider text-white/75">Phone</p>
          <a href={phoneHref} className="inline-flex min-h-[44px] items-center text-base font-medium text-white hover:text-[#7cb3ff]">{phone}</a></div>
      </div>
      <div className="flex items-start gap-3"><MessageCircle size={20} className="mt-0.5 shrink-0 text-[#7cb3ff]" aria-hidden="true" />
        <div><p className="font-mono text-xs uppercase tracking-wider text-white/75">WhatsApp</p>
          <a href={safeExternalUrl(content.contactWhatsappUrl) || SITE.whatsappChatUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-base font-medium text-[#7cb3ff] hover:text-white">{content.contactWhatsappLabel || 'Message us on WhatsApp'}</a></div>
      </div>
      <div className="flex items-start gap-3"><MapPin size={20} className="mt-0.5 shrink-0 text-[#7cb3ff]" aria-hidden="true" />
        <div><p className="font-mono text-xs uppercase tracking-wider text-white/75">Location</p><p className="mt-0.5 text-base font-medium text-white">{content.contactLocation || SITE.city}</p></div>
      </div>
    </div>
    <div className="space-y-3 border-t border-white/15 pt-4"><p className="font-mono text-xs uppercase tracking-wider text-white/75">Social</p>
      <div className="flex items-center gap-2">{socials.map(({ label, href, icon: Icon }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
        className="inline-flex h-11 w-11 items-center justify-center rounded-button border border-[#243B63] bg-[#111E36] text-[#E2ECFA] hover:border-[#7CB3FF] hover:text-[#7CB3FF]">
        <Icon size={20} aria-hidden="true" /></a>)}</div>
    </div>
  </div>;
}
