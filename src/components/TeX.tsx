import { useMemo } from 'react';
import katex from 'katex';

interface TeXProps {
  math: string;
  block?: boolean;
  className?: string;
}

export function TeX({ math, block = false, className = '' }: TeXProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: block,
        throwOnError: false,
        output: 'html',
        strict: 'ignore',
      });
    } catch {
      return math;
    }
  }, [math, block]);

  if (block) {
    return (
      <div
        className={className}
        dangerouslySetInnerHTML={{ __html: html }}
        aria-label={math}
      />
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
      aria-label={math}
    />
  );
}
