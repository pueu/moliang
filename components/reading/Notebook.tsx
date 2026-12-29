'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, Bookmark, BookmarkCheck, Link2, NotebookPen } from 'lucide-react';
import { publicPath } from '@/siteConfig';
import Sheet from './Sheet';
import PostcardButton from './PostcardButton';
import styles from './reading.module.css';

export type Clip = {
  slug: string;
  id: string;
  text: string;
  title: string;
  author: string;
};

const storageKey = 'moliang.excerpts.v1:' + publicPath('/');
const changed = 'moliang:excerpts';
const empty = () => '[]';

function subscribe(update: () => void) {
  window.addEventListener('storage', update);
  window.addEventListener(changed, update);
  return () => {
    window.removeEventListener('storage', update);
    window.removeEventListener(changed, update);
  };
}

function snapshot() {
  try { return localStorage.getItem(storageKey) ?? '[]'; }
  catch { return null; }
}

function decode(raw: string | null): Clip[] {
  try {
    const list = JSON.parse(raw ?? '[]');
    return Array.isArray(list) ? list.filter(item => item &&
      ['slug', 'id', 'text', 'title', 'author'].every(key => typeof item[key] === 'string') &&
      /^p-[0-9a-f]{12}(-\d+)?$/.test(item.id) && !/[/\\]/.test(item.slug)) : [];
  } catch { return []; }
}

function same(a: Clip, b: Clip) {
  return a.slug === b.slug && a.id === b.id;
}

export function useClips() {
  const raw = useSyncExternalStore(subscribe, snapshot, empty);
  return useMemo(() => decode(raw), [raw]);
}

function save(clip: Clip, remove: boolean) {
  const other = decode(snapshot()).filter(item => !same(item, clip));
  localStorage.setItem(storageKey, JSON.stringify(remove ? other : [clip, ...other]));
  window.dispatchEvent(new Event(changed));
}

function href(clip: Clip) {
  return publicPath('/posts/' + encodeURIComponent(clip.slug) + '/#' + clip.id);
}

function ClipActions({ clip, saved, onRemove }: { clip: Clip; saved: boolean; onRemove?: () => void }) {
  const [status, setStatus] = useState('');
  const [manual, setManual] = useState('');
  function toggle() {
    try {
      save(clip, saved);
      setStatus(saved ? '已移出摘抄夹。' : '已保存在这个浏览器的摘抄夹里。');
      if (saved) onRemove?.();
    } catch { setStatus('浏览器无法保存摘抄，试试复制段落链接。'); }
  }

  async function copyLink() {
    const url = new URL(href(clip), window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setManual('');
      setStatus('段落链接已复制。');
    } catch {
      setManual(url);
      setStatus('请选中下面的链接手动复制。');
    }
  }

  return (
    <>
      <div className={styles.actions}>
        <button type="button" className={styles.secondary} aria-pressed={saved} onClick={toggle}>
          {saved ? <BookmarkCheck aria-hidden size={17} /> : <Bookmark aria-hidden size={17} />}
          {saved ? '移出摘抄夹' : '收入摘抄夹'}
        </button>
        <button type="button" className={styles.secondary} onClick={copyLink}>
          <Link2 size={17} aria-hidden /> 复制段落链接
        </button>
        <PostcardButton slug={clip.slug} text={clip.text} signature={clip.author} />
      </div>
      <p role="status" className={styles.feedback}>{status}</p>
      {manual && <input readOnly aria-label="段落链接" value={manual} onFocus={event => event.target.select()} />}
    </>
  );
}

export function ExcerptSheet({ clip, dismiss }: { clip: Clip; dismiss: () => void }) {
  const clips = useClips();
  return (
    <Sheet title="摘下这一段" onDismiss={dismiss}>
      <blockquote className={styles.quote}>{clip.text}</blockquote>
      <p className={styles.source}>{clip.author}《{clip.title}》</p>
      <ClipActions clip={clip} saved={clips.some(item => same(clip, item))} />
    </Sheet>
  );
}

export function NotebookButton() {
  const [open, setOpen] = useState(false);
  const [removed, setRemoved] = useState<Clip | null>(null);
  const [error, setError] = useState('');
  const clips = useClips();
  function undo() {
    if (!removed) return;
    try {
      save(removed, false);
      setRemoved(null);
      setError('');
    } catch { setError('浏览器无法保存，暂时未能恢复。'); }
  }
  return (
    <>
      <button type="button" className={styles.inlineAction} onClick={() => setOpen(true)} aria-haspopup="dialog">
        <NotebookPen aria-hidden size={16} /> 摘抄夹{clips.length ? ' ' + clips.length : ''}
      </button>
      {open && (
        <Sheet title="我的摘抄夹" onDismiss={() => { setOpen(false); setRemoved(null); setError(''); }}>
          <p className={styles.hint}>摘抄只保存在当前浏览器。点文章名，回到摘录的位置。</p>
          <div role="status" className={styles.feedback}>
            {removed && <>已移出一段。<button type="button" className={styles.inlineAction} onClick={undo}>撤销</button>{error}</>}
          </div>
          {clips.length === 0 && (
            <div className={styles.blank}>
              <Bookmark aria-hidden size={30} />
              <p>翻开一篇文章，点段落旁的书签，就能把它收在这里。</p>
            </div>
          )}
          {clips.map(clip => (
            <div className={styles.entry} key={href(clip)}>
              <blockquote className={styles.quote}>{clip.text}</blockquote>
              <a href={href(clip)} className={styles.source} onClick={() => setOpen(false)}>
                {clip.author}《{clip.title}》<ArrowUpRight aria-hidden size={16} />
              </a>
              <ClipActions clip={clip} saved onRemove={() => setRemoved(clip)} />
            </div>
          ))}
        </Sheet>
      )}
    </>
  );
}
