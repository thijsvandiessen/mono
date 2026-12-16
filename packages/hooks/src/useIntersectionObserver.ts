import { type RefObject, useEffect, useState } from "react";

interface Props {
  enabled?: boolean;
  ref: RefObject<HTMLElement | null>;
  options?: IntersectionObserverInit;
}

export const useIntersectionObserver = ({ enabled, ref, options }: Props) => {
  const [entry, setEntry] = useState<IntersectionObserverEntry | undefined>();

  useEffect(() => {
    if (!enabled || !ref.current || !("IntersectionObserver" in globalThis)) return;

    const observer = new IntersectionObserver(([observed]) => setEntry(observed), options);

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [enabled, ref, options]);

  return [entry];
};
