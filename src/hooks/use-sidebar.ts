import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'lg-sidebar-expanded';

export function useSidebar() {
  const [expanded, setExpanded] = useState(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem(STORAGE_KEY) !== 'false';
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(expanded));
  }, [expanded]);

  const toggleDesktop = useCallback(() => {
    setExpanded(prev => !prev);
  }, []);

  const openMobile = useCallback(() => setMobileOpen(true), []);
  const closeMobile = useCallback(() => setMobileOpen(false), []);

  const toggleMenu = useCallback(() => {
    if (window.matchMedia('(min-width: 1024px)').matches) {
      setExpanded(prev => !prev);
    } else {
      setMobileOpen(true);
    }
  }, []);

  return {
    expanded,
    mobileOpen,
    setMobileOpen,
    toggleDesktop,
    toggleMenu,
    openMobile,
    closeMobile,
  };
}
