import { useState, useEffect } from 'react';

export function useWide() {
  const [w, setW] = useState(innerWidth);
  useEffect(() => {
    const h = () => setW(innerWidth);
    addEventListener('resize', h);
    return () => removeEventListener('resize', h);
  }, []);
  return w;
}
