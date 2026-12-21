import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function readFilters(search) {
  const params = new URLSearchParams(search);
  return { searchTerm: params.get('work') || '', category: params.get('field') || 'All' };
}

export function useWorkFilters() {
  const location = useLocation();
  const navigate = useNavigate();
  const [filters, setFilters] = useState(() => readFilters(location.search));

  useEffect(() => setFilters(readFilters(location.search)), [location.search]);

  const updateFilters = useCallback((next, replace = true) => {
    setFilters(next);
    const params = new URLSearchParams(location.search);
    if (next.searchTerm.trim()) params.set('work', next.searchTerm);
    else params.delete('work');
    if (next.category !== 'All') params.set('field', next.category);
    else params.delete('field');
    const query = params.toString();
    navigate({ pathname: location.pathname, search: query ? `?${query}` : '', hash: location.hash }, {
      replace, preventScrollReset: true,
    });
  }, [location.hash, location.pathname, location.search, navigate]);

  const setSearchTerm = useCallback((searchTerm) => {
    updateFilters({ ...filters, searchTerm }, true);
  }, [filters, updateFilters]);

  const setCategory = useCallback((category) => {
    updateFilters({ ...filters, category }, false);
  }, [filters, updateFilters]);

  const resetFilters = useCallback(() => updateFilters({ searchTerm: '', category: 'All' }, true), [updateFilters]);
  return { ...filters, setSearchTerm, setCategory, resetFilters };
}
