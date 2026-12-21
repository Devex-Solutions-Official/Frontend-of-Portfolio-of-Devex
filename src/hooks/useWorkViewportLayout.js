import { useEffect, useState } from 'react';

function getViewportLayout() {
  if (typeof window === 'undefined' || !window.matchMedia) return { initialCount: 6, firstRowCount: 3 };
  if (window.matchMedia('(min-width: 1024px)').matches) return { initialCount: 6, firstRowCount: 3 };
  if (window.matchMedia('(min-width: 768px)').matches) return { initialCount: 4, firstRowCount: 2 };
  return { initialCount: 3, firstRowCount: 1 };
}

export function useWorkViewportLayout() {
  const [layout, setLayout] = useState(getViewportLayout);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const large = window.matchMedia('(min-width: 1024px)');
    const medium = window.matchMedia('(min-width: 768px)');
    const syncLayout = () => setLayout(getViewportLayout());
    large.addEventListener('change', syncLayout);
    medium.addEventListener('change', syncLayout);
    return () => {
      large.removeEventListener('change', syncLayout);
      medium.removeEventListener('change', syncLayout);
    };
  }, []);
  return layout;
}
