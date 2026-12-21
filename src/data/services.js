import { Code2, Cpu, Globe, PenTool, ShoppingBag, Workflow } from 'lucide-react';

export const HERO_FACTS = [
  'Based in Lahore',
  'Web, AI and custom software',
  'Live projects you can open',
];

/**
 * Editable mapping of per-service stack chips shown in ServicesSection.
 * Names must match items in `TECH_STACK_GROUPS` (client/src/data/company.js).
 */
export const SERVICE_STACK_MAP = {
  'web-development': ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS'],
  'custom-software': ['PHP', 'Node.js', 'Python', 'MySQL'],
  ecommerce: ['React', 'PHP', 'MySQL', 'Cloudinary'],
  'ui-ux-design': ['Figma', 'Tailwind CSS', 'Bootstrap'],
  'ai-automation': ['Python', 'Node.js', 'Postman'],
  'ai-solutions': ['Python', 'Node.js', 'Firebase'],
};

/**
 * Editable services data. `deliverables` holds 3 short "What you get" bullets per service.
 */
export const SERVICES = [
  {
    id: 'web-development',
    title: 'Web Development',
    description:
      'Clean, responsive websites built for fast loading and clear navigation across desktop and mobile devices.',
    icon: Globe,
    deliverables: [
      'Responsive desktop and mobile layouts',
      'Fast-loading pages with clean markup',
      'Clear navigation and contact flows',
    ],
    stackNames: ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS'],
  },
  {
    id: 'custom-software',
    title: 'Custom Software Development',
    description:
      'Software tailored to your business rules, inventory tracking, and internal workflows without unnecessary bloat.',
    icon: Code2,
    deliverables: [
      'Logic built around your business rules',
      'Inventory tracking and data records',
      'Focused internal workflows without bloat',
    ],
    stackNames: ['PHP', 'Node.js', 'Python', 'MySQL'],
  },
  {
    id: 'ecommerce',
    title: 'E-commerce',
    description:
      'Complete online storefronts with product management, order handling, CRM sections, and courier API integrations.',
    icon: ShoppingBag,
    deliverables: [
      'Storefront and product administration',
      'Order handling and CRM sections',
      'Courier API delivery integrations',
    ],
    stackNames: ['React', 'PHP', 'MySQL', 'Cloudinary'],
  },
  {
    id: 'ui-ux-design',
    title: 'UI/UX Design',
    description:
      'Practical interfaces focused on readable typography, accessible forms, and straightforward user flows.',
    icon: PenTool,
    deliverables: [
      'Readable typography and clear hierarchy',
      'Accessible forms and clean spacing',
      'Straightforward multi-screen user flows',
    ],
    stackNames: ['Figma', 'Tailwind CSS', 'Bootstrap'],
  },
  {
    id: 'ai-automation',
    title: 'AI Automation',
    description:
      'Workflow automations that connect forms, notifications, and routine back-office tasks to reduce manual work.',
    icon: Workflow,
    deliverables: [
      'Connected forms and alert pipelines',
      'Automated routine back-office tasks',
      'Webhook and API sync across tools',
    ],
    stackNames: ['Python', 'Node.js', 'Postman'],
  },
  {
    id: 'ai-solutions',
    title: 'AI Solutions',
    description:
      'Custom AI-assisted tools integrated into your existing systems with clear boundaries and predictable behavior.',
    icon: Cpu,
    deliverables: [
      'AI-assisted tools inside your systems',
      'Clear operational scopes and guardrails',
      'Predictable output across workflows',
    ],
    stackNames: ['Python', 'Node.js', 'Firebase'],
  },
];
