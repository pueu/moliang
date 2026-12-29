'use client';

import { useState, useSyncExternalStore } from 'react';
import { ArrowUp, LayoutGrid, ListTree, Search } from 'lucide-react';
import type { PostSummary } from '@/lib/posts';
import { NotebookButton } from './reading/Notebook';
import TimelineNode from './TimelineNode';
import styles from './reading/reading.module.css';

const changed = 'moliang:archive';
function subscribe(update: () => void) {
  window.addEventListener('popstate', update);
  window.addEventListener(changed, update);
  return () => {
    window.removeEventListener('popstate', update);
    window.removeEventListener(changed, update);
  };
}

function setFilter(key: string, value: string) {
  const url = new URL(location.href);
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  window.history.replaceState(null, '', url);
  window.dispatchEvent(new Event(changed));
}

export default function TimelineClient({ posts }: { posts: PostSummary[] }) {
  const params = new URLSearchParams(useSyncExternalStore(subscribe, () => location.search, () => ''));
  const tag = params.get('tag') || '';
  const grid = params.get('view') !== 'timeline';
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const tags = [...new Set(posts.flatMap(post => post.tags))];
  const results = posts.filter(post =>
    (!tag || post.tags.includes(tag)) && [post.title, post.author, post.description, ...post.tags]
      .some(field => field.toLowerCase().includes(term))
  );

  return (
    <main className={styles.archive} id="archive">
      <header className={styles.archiveHead}>
        <div>
          <h1>归档与探索</h1>
          <NotebookButton />
        </div>
        <label className={styles.search}>
          <Search size={18} aria-hidden />
          <input type="search" name="query" autoComplete="off" aria-label="搜索文章、作者或标签" placeholder="搜索文章、作者或标签…" value={query} onChange={e => setQuery(e.target.value)} />
        </label>
      </header>
      <div className={styles.filters}>
        <div className={styles.tags} role="group" aria-label="按标签筛选">
          <button type="button" aria-pressed={!tag} onClick={() => setFilter('tag', '')}>全部 {posts.length}</button>
          {tags.map(name => <button type="button" key={name} aria-pressed={name === tag} onClick={() => setFilter('tag', name)}>
            {name} <span>{posts.filter(post => post.tags.includes(name)).length}</span>
          </button>)}
        </div>
        <div role="group" aria-label="切换视图" className={styles.view}>
          <button type="button" aria-label="网格视图" title="网格视图" aria-pressed={grid} onClick={() => setFilter('view', '')}><LayoutGrid size={19} aria-hidden /></button>
          <button type="button" aria-label="时间线视图" title="时间线视图" aria-pressed={!grid} onClick={() => setFilter('view', 'timeline')}><ListTree size={20} aria-hidden /></button>
        </div>
      </div>
      <p className="sr-only" role="status">找到 {results.length} 篇文章</p>
      {results.length > 0 ? (
        <div className={grid ? styles.grid : styles.timeline}>
          {results.map(post => <TimelineNode key={post.slug} post={post} />)}
        </div>
      ) : (
        <div className={styles.blank}>
          {posts.length ? <>没有符合条件的文章。<button type="button" className={styles.inlineAction} onClick={() => { setQuery(''); setFilter('tag', ''); }}>清空筛选</button></> : '这里还没有文章。'}
        </div>
      )}
      {results.length > 2 && <a className={styles.backTop} href="#archive"><ArrowUp size={16} aria-hidden />回到顶部</a>}
    </main>
  );
}
