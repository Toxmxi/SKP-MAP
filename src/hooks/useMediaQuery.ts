import { useEffect, useState } from 'react';

/** Breakpoints matching Tailwind's defaults (sm 640, md 768, lg 1024). */
export const MQ_MOBILE = '(max-width: 639.98px)';
export const MQ_BELOW_MD = '(max-width: 767.98px)';
export const MQ_ROOMY = '(min-width: 1024px) and (min-height: 600px)';

function matches(query: string): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(query).matches
    : false;
}

export function useMediaQuery(query: string): boolean {
  const [value, setValue] = useState(() => matches(query));

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(query);
    const onChange = () => setValue(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return value;
}

/** One-off check for initial state, without subscribing. */
export function matchesMediaQuery(query: string): boolean {
  return matches(query);
}
