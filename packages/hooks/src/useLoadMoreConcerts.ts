import { type Concert, ConcertModelOrderBy, getConcerts } from "@mono/data";
import { useEffect, useRef, useState } from "react";

import { useIntersectionObserver } from "./useIntersectionObserver.js";

interface Props {
  initialSkip: number;
  numberOfConcerts: number;
}

const interval = 10;

export const useLoadMoreConcerts = ({ initialSkip, numberOfConcerts }: Props) => {
  const [skip, setSkip] = useState(initialSkip);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [concerts, setConcerts] = useState<Concert[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  // Aborted on unmount so a response that arrives later doesn't update state.
  // The request itself isn't cancelled: per-request fetchOptions in urql
  // would replace the client's, including the DatoCMS auth headers.
  const controller = useRef<AbortController>(null);
  const [entry] = useIntersectionObserver({
    enabled: numberOfConcerts > 0,
    ref,
  });

  useEffect(() => {
    const current = new AbortController();
    controller.current = current;
    return () => current.abort();
  }, []);

  useEffect(() => {
    if (loading || failed) return;
    if (!entry?.isIntersecting) return;
    if (!numberOfConcerts) return;
    if (concerts.length === numberOfConcerts - initialSkip) return;
    if (skip > numberOfConcerts) return;
    const raf = requestAnimationFrame(() => {
      const signal = controller.current?.signal;
      setLoading(true);
      getConcerts({
        skip,
        first: interval,
        order: [ConcertModelOrderBy.PositionAsc],
      })
        .then(({ data, error }) => {
          if (signal?.aborted) return;
          // Stop here instead of skipping the page, or every failure would
          // silently drop ten concerts and immediately request the next ten.
          if (error) {
            setFailed(true);
            return;
          }
          setConcerts((prev) => [...prev, ...data]);
          setSkip((prev) => prev + interval);
        })
        .catch(() => {
          if (!signal?.aborted) setFailed(true);
        })
        .finally(() => {
          if (!signal?.aborted) setLoading(false);
        });
    });

    return () => {
      cancelAnimationFrame(raf);
    };
  }, [
    loading,
    failed,
    skip,
    numberOfConcerts,
    entry?.isIntersecting,
    concerts.length,
    initialSkip,
  ]);

  return {
    concerts,
    failed,
    retry: () => setFailed(false),
    ref,
  };
};
