'use client';

import { useEffect, useState } from 'react';
import type { SectionLink } from '@/lib/article';
import styles from './reading/reading.module.css';

export default function ClientTOC({ toc }: { toc: SectionLink[] }) {
  const [active, setActive] = useState('');
  useEffect(() => {
    function track() {
      // A saved excerpt can re-render the Markdown. Always use the currently attached headings.
      let id = '';
      const threshold = Math.max(132, parseFloat(getComputedStyle(document.documentElement).fontSize) * 5 + 12);
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      for (const item of toc) {
        const heading = document.getElementById(item.id);
        if (!heading || (!atEnd && heading.getBoundingClientRect().top > threshold)) break;
        id = heading.id;
      }
      setActive(id);
    }
    const frame = requestAnimationFrame(track);
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('resize', track);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', track);
      window.removeEventListener('resize', track);
    };
  }, [toc]);

  return (
    <nav aria-label="文章目录" className={styles.toc}>
      <h2>文章目录</h2>
      {toc.map(({ id, level, text }) => (
        <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined} data-level={level}>
          {text}
        </a>
      ))}
    </nav>
  );
}
