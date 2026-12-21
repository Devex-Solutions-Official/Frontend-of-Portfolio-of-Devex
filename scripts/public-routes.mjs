export const publicRoutes = [
  { path: '/', priority: '1.0' },
  {
    path: '/work/underpure', priority: '0.8', title: 'UnderPure — E-commerce case study',
    description: "Explore UnderPure's apparel storefront, product operations, CRM, and courier integrations built by Devex Solutions.",
  },
  {
    path: '/work/quickbite', priority: '0.8', title: 'QuickBite — Restaurant system case study',
    description: 'Explore QuickBite digital menus, restaurant order management, live tracking, and role-based workflows built by Devex Solutions.',
  },
  { path: '/privacy', priority: '0.4' },
];

export const projectRoutes = publicRoutes.filter((route) => route.title);
