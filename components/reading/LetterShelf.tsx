'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, BookOpen, Mails } from 'lucide-react';
import type { PostSummary } from '@/lib/posts';
import { NotebookButton } from './Notebook';
import PostcardButton from './PostcardButton';
import styles from './reading.module.css';

export default function LetterShelf({ posts }: { posts: PostSummary[] }) {
  const [index, setIndex] = useState(0);
  const post = posts[index];
  if (!post) return null;
  const href = '/posts/' + post.slug + '/';

  return (
    <section aria-label="最近的文章" className={styles.shelf}>
      <div className={styles.spread}>
        <Link className={styles.art} href={href} aria-label={'阅读《' + post.title + '》'} tabIndex={-1}>
          <Image key={post.slug} fill sizes="(max-width: 760px) 100vw, 535px" loading="eager" src={post.cover} alt={post.coverAlt} />
        </Link>
        <div className={styles.letter}>
          <div className={styles.shelfHead}>
            <span><Mails aria-hidden size={19} /> 最近来信</span>
            <div>
              <NotebookButton />
              <Link href="/timeline/">全部文章 <ArrowUpRight aria-hidden size={15} /></Link>
            </div>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <div key={post.slug} className={styles.story}>
              <h2><Link href={href}>{post.title}</Link></h2>
              <p>{post.description}</p>
            </div>
          </div>
          <div className={styles.byline}>
            <span>{post.author}</span><time dateTime={post.date}>{post.date.slice(0, 10)}</time>
            <span>约 {post.minutes} 分钟</span>
          </div>
          <div className={styles.actions}>
            <Link href={href} className={styles.primary}><BookOpen aria-hidden size={17} /> 阅读全文</Link>
            <PostcardButton key={post.slug} slug={post.slug} />
          </div>
        </div>
      </div>
      {posts.length > 1 && (
        <div role="group" aria-label="切换文章" className={styles.thumbs}>
          {posts.map((item, i) => (
            <button type="button" aria-label={'预览《' + item.title + '》'} aria-pressed={i === index} key={item.slug} onClick={() => setIndex(i)}>
              <Image src={item.cover} width={64} height={44} alt="" />
              <span>{item.title}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
