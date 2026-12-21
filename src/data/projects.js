import cloudinaryAssets from './cloudinary-assets.json';

const projectAssetModules = import.meta.glob('../assets/projects/*.webp', {
  eager: true,
  import: 'default',
});

/**
 * Resolve gallery/image entries (string filename or descriptor object) against
 * existing .webp files in src/assets/projects/. Missing files are skipped.
 *
 * @param {Array<string|{file: string, alt?: string, caption?: string, type?: 'desktop'|'mobile', width?: number, height?: number}>} entries
 * @param {string} projectName
 */
export function resolveProjectImages(entries = [], projectName = '') {
  return entries
    .map((entry) => {
      const normalized = typeof entry === 'string' ? { file: entry } : entry;
      const assetKey = `../assets/projects/${normalized.file}`;
      const src = (typeof normalized.file === 'string' && /^https:\/\//i.test(normalized.file))
        ? normalized.file
        : cloudinaryAssets[normalized.file] || projectAssetModules[assetKey];

      if (!src) {
        return null;
      }

      const inferredType =
        normalized.type || (/mobile/i.test(normalized.file) ? 'mobile' : 'desktop');

      return {
        file: normalized.file,
        src,
        alt: normalized.alt || `${projectName} screenshot`,
        caption: normalized.caption || '',
        type: inferredType,
        width: normalized.width,
        height: normalized.height,
      };
    })
    .filter(Boolean);
}

/**
 * Returns the primary card image for a project, or null when `image` is empty (`""`)
 * so callers render the unified ImagePlaceholder.
 *
 * @param {object} project
 */
export function getProjectCardImage(project) {
  if (typeof project.image === 'string') {
    if (project.image.trim() === '') {
      return null;
    }
    const directSrc = /^https:\/\//i.test(project.image)
      ? project.image
      : cloudinaryAssets[project.image] || projectAssetModules[`../assets/projects/${project.image}`];
    if (!directSrc && !project.image.includes('/')) {
      return null;
    }
    const firstGalleryItem = Array.isArray(project.gallery) ? project.gallery[0] : null;
    return {
      file: project.image,
      src: directSrc || project.image,
      alt: project.imageAlt || firstGalleryItem?.alt || `${project.name} screenshot`,
      width: firstGalleryItem?.width || 1280,
      height: firstGalleryItem?.height || 800,
    };
  }

  const gallery = resolveProjectImages(project.gallery, project.name);
  return gallery.find((img) => img.type !== 'mobile') || gallery[0] || null;
}

/**
 * Portfolio projects — single data source feeding WorkSection and ProjectDetailPage.
 * Schema: { slug, name, category, status, role, summary, longDescription,
 *           stack[], liveUrl, href, image, imageAlt, gallery[], capabilities[] }
 * Set `image: ''` to display the neutral ImagePlaceholder on the card.
 */
export const PROJECTS = [
  {
    slug: 'underpure',
    name: 'UnderPure',
    category: 'E-commerce',
    status: 'Live',
    role: 'End-to-end web development',
    summary:
      "Complete e-commerce store for women's apparel with a customer storefront, full admin panel, built-in storefront CRM, and PostEx courier integration.",
    challenge: 'The storefront needed to support apparel discovery, product and inventory updates, order operations, and customer communication in one workflow.',
    longDescription:
      "UnderPure is a complete e-commerce store for women's apparel. It includes a customer storefront and a full admin panel for product and inventory management, order management, and a built-in CRM to manage every section of the storefront. Integrations include the PostEx courier API along with email and WhatsApp notifications.",
    stack: ['React', 'PHP', 'MySQL', 'Cloudinary CDN', 'PostEx API'],
    liveUrl: 'https://www.underpure.com/',
    href: '/work/underpure',
    image: 'underpure-homepage.webp',
    imageAlt: 'UnderPure desktop storefront homepage',
    gallery: [
      {
        file: 'underpure-homepage.webp',
        alt: 'UnderPure desktop storefront homepage',
        caption: 'Storefront homepage',
        type: 'desktop',
        width: 1599,
        height: 767,
      },
      {
        file: 'underpure-productpage.webp',
        alt: 'UnderPure desktop clothing catalog page',
        caption: 'Clothing catalog',
        type: 'desktop',
        width: 1599,
        height: 765,
      },
      {
        file: 'underpure-mobile-product-detail.webp',
        alt: 'UnderPure mobile product detail page',
        caption: 'Mobile product detail',
        type: 'mobile',
        width: 377,
        height: 671,
      },
    ],
    capabilities: [
      "Customer storefront for women's apparel",
      'Admin panel for product and inventory management',
      'Order management',
      'Built-in CRM to manage every section of the storefront',
      'PostEx courier API integration',
      'Email and WhatsApp notifications',
    ],
  },
  {
    slug: 'quickbite',
    name: 'QuickBite',
    category: 'Web Application',
    status: 'Live',
    role: 'End-to-end web development',
    summary:
      'Restaurant management system with a QR-code digital menu, live order tracking, and role-based panels for Admin, Cashier, Rider, and Dispatcher.',
    challenge: 'Restaurant teams needed one connected flow for customer orders, kitchen handling, delivery coordination, and order status updates.',
    longDescription:
      'QuickBite is a restaurant management system. Customers scan a QR code to open a digital menu on their phone, place an order that reaches both the kitchen and the customer, and track it live. Role-based panels cover Admin, Cashier, Rider, and Dispatcher workflows.',
    stack: ['React', 'PHP', 'MySQL', 'Cloudinary CDN'],
    liveUrl: 'https://quickibite.onrender.com/',
    href: '/work/quickbite',
    image: 'quickbite-homepage.webp',
    imageAlt: 'QuickBite desktop homepage',
    gallery: [
      {
        file: 'quickbite-homepage.webp',
        alt: 'QuickBite desktop homepage',
        caption: 'Storefront homepage',
        type: 'desktop',
        width: 1599,
        height: 764,
      },
      {
        file: 'quickbite-menu-page.webp',
        alt: 'QuickBite digital menu page',
        caption: 'Digital menu',
        type: 'desktop',
        width: 1599,
        height: 768,
      },
      {
        file: 'quickbite-tracking-page.webp',
        alt: 'QuickBite live order tracking screen',
        caption: 'Live order tracking',
        type: 'desktop',
        width: 1599,
        height: 769,
      },
    ],
    capabilities: [
      'QR code digital menu opened on customer phones',
      'Orders reach both the kitchen and the customer',
      'Live order tracking',
      'Admin panel for orders, inventory, staff attendance and salaries, and records',
      'Cashier panel for cash and order handling',
      'Rider panel to update delivery status, visible to customer and admin in real time',
      'Dispatcher panel',
    ],
  },
];
