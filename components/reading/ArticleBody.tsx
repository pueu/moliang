'use client';

import { memo, useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import type { ArticleBlock } from '@/lib/article';
import type { PostSummary } from '@/lib/posts';
import { type Clip, ExcerptSheet, useClips } from './Notebook';
import styles from './reading.module.css';

type Props = { blocks: ArticleBlock[]; post: Pick<PostSummary, 'slug' | 'title' | 'author'> };

const Markdown = memo(function Markdown({ html }: { html: string }) {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
});

export default function ArticleBody({ blocks, post }: Props) {
  const [selected, setSelected] = useState<Clip | null>(null);
  const clips = useClips();
  const saved = new Set(clips.filter(item => item.slug === post.slug).map(item => item.id));

  useEffect(() => {
    // Center direct visits and jumps from a saved excerpt after hydration.
    function followExcerpt() {
      const id = location.hash.slice(1);
      if (!id.startsWith('p-')) return;
      const target = document.getElementById(id);
      target?.scrollIntoView({ block: 'center', behavior: 'instant' });
      target?.focus({ preventScroll: true });
    }
    const frame = requestAnimationFrame(followExcerpt);
    window.addEventListener('hashchange', followExcerpt);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', followExcerpt);
    };
  }, [post.slug]);

  return (
    <>
      <div id="article-content" className={styles.prose}>
        {blocks.map(({ html, excerpt }, index) => {
          if (!excerpt) return <Markdown key={index} html={html} />;
          const { text, id, number } = excerpt;
          const marked = saved.has(id);
          return (
            <div key={id} className={styles.paragraph} id={id} tabIndex={-1}>
              <Markdown html={html} />
              <button
                type="button" aria-label={(marked ? '已收藏，查看第 ' : '摘录第 ') + number + ' 段'}
                aria-haspopup="dialog" title="摘抄、复制链接或做成明信片"
                data-marked={marked || undefined} onClick={() => setSelected({ ...post, id, text })}
              >
                <Bookmark size={17} fill={marked ? 'currentColor' : 'none'} aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
      {selected && <ExcerptSheet clip={selected} dismiss={() => setSelected(null)} />}
    </>
  );
}
