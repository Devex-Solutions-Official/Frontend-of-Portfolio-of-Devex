import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const ContentContext = createContext({ content: {}, loading: true, refresh: async () => {} });

export function ContentProvider({ children }) {
  const [content, setContent] = useState({});
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/content');
      const payload = await response.json();
      if (!response.ok || !payload.ok) throw new Error(payload.error || 'Content load failed.');
      setContent(payload.content || {});
    } catch (error) {
      console.error('Unable to load portfolio content:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  const value = useMemo(() => ({ content, setContent, loading, refresh }), [content, loading, refresh]);
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function ContentOverrideProvider({ content, children }) {
  const value = useMemo(() => ({ content, loading: false, setContent: () => {}, refresh: () => Promise.resolve(content) }), [content]);
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useSiteContent() {
  return useContext(ContentContext);
}
