import Image from 'next/image';
import Link from 'next/link';
import type { PostSummary } from '@/lib/posts';
import styles from './reading/reading.module.css';

export default function TimelineNode({ post }: { post: PostSummary }) {
  return (
    <Link href={'/posts/' + post.slug + '/'} className={styles.storyLink}>
      <Image src={post.cover} alt={post.coverAlt} width={1672} height={941} />
      <div>
        <div className={styles.byline}>
          <span>{post.author}</span><time dateTime={post.date}>{post.date.slice(0, 10)}</time>
          <span>约 {post.minutes} 分钟</span>
        </div>
        <h2>{post.title}</h2>
        <p>{post.description}</p>
        <div className={styles.topics}>{post.tags.map(tag => <span key={tag}>#{tag}</span>)}</div>
      </div>
    </Link>
  );
}
