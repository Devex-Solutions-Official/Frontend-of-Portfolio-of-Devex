/**
 * Central brand, navigation, contact, and social configuration for Devex Solutions.
 */
const WHATSAPP_PREFILL = 'Hi Devex Solutions, I would like to discuss a project.';

export const SITE = {
  name: 'Devex Solutions',
  shortName: 'DeveX',
  tagline: 'Web, AI, and custom software for growing businesses.',
  city: 'Lahore, Pakistan',
  email: 'devexsolutionsofficials@gmail.com',
  phone: '+92 370 7183301',
  phoneHref: 'tel:+923707183301',
  whatsappUrl: 'https://wa.me/923707183301',
  whatsappChatUrl: `https://wa.me/923707183301?text=${encodeURIComponent(WHATSAPP_PREFILL)}`,
  socials: {
    facebook: 'https://www.facebook.com/profile.php?id=61597155056627',
    linkedin: 'https://www.linkedin.com/company/144190610/',
    github: 'https://github.com/Devex-Solutions-Official',
    // TODO: Add Instagram URL once the official account is created.
  },
};

export const NAV_LINKS = [
  { label: 'Services', href: '/#services', sectionId: 'services' },
  { label: 'Work', href: '/#work', sectionId: 'work' },
  { label: 'Process', href: '/#process', sectionId: 'process' },
  { label: 'About', href: '/#about', sectionId: 'about' },
  { label: 'FAQ', href: '/#faq', sectionId: 'faq' },
  { label: 'Contact', href: '/#contact', sectionId: 'contact' },
];

export const FOOTER_COMPANY_LINKS = [
  { label: 'About', href: '/#about' },
  { label: 'Work', href: '/#work' },
  { label: 'Process', href: '/#process' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'Contact', href: '/#contact' },
];
