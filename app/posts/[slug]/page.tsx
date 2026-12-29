import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Bookmark } from 'lucide-react';
import 'highlight.js/styles/atom-one-dark.css';
import Navbar from '@/components/Navbar';
import PageTransition from '@/components/PageTransition';
import ClientSocials from '@/components/ClientSocials';
import ClientTOC from '@/components/ClientTOC';
import Comments from '@/components/Comments';
import SidebarLyric from '@/components/SidebarLyric';
import ArticleBody from '@/components/reading/ArticleBody';
import { NotebookButton } from '@/components/reading/Notebook';
import PostcardButton from '@/components/reading/PostcardButton';
import styles from '@/components/reading/reading.module.css';
import { siteConfig } from '@/siteConfig';
import { listPosts, readPost } from '@/lib/posts';
import { renderArticle } from '@/lib/article';

type PostProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  const entries = listPosts().map(({ slug }) => ({ slug }));
  // Static export needs a path even when the blog is empty.
  return entries.length ? entries : [{ slug: '_empty' }];
}

export async function generateMetadata({ params }: PostProps) {
  const data = readPost((await params).slug);
  if (!data) return {};
  const { title, description, author } = data.post;
  return { title: title + ' | ' + siteConfig.title, description, authors: [{ name: author }] };
}

export default async function Post({ params }: PostProps) {
  const data = readPost((await params).slug);
  if (!data) notFound();
  const { post, content } = data;
  const { blocks, toc } = await renderArticle(content);
  const others = listPosts().filter(item => item.slug !== post.slug).slice(0, 3);

  return (
    <div className="min-h-screen relative pb-20">
      <Navbar />
      <a className={styles.skip} href="#article-content">跳到正文</a>
      <PageTransition>
        <main className={styles.reader}>
          <article className={styles.paper}>
            <Image className={styles.cover} src={post.cover} alt={post.coverAlt} width={1672} height={941} loading="eager" fetchPriority="high" />
            <div className={styles.page}>
              <div className={styles.readerTools}>
                <Link href="/timeline/"><ArrowLeft size={16} aria-hidden /> 全部文章</Link>
                <NotebookButton />
                <PostcardButton slug={post.slug} />
              </div>
              <header className={styles.masthead}>
                <h1>{post.title}</h1>
                <div className={styles.byline}>
                  <span>文 / <b translate="no">{post.author}</b></span>
                  <time dateTime={post.date}>{post.date.slice(0, 10)}</time>
                  <span>约 {post.minutes} 分钟</span>
                </div>
                <div className={styles.topics}>
                  {post.tags.map(tag => <Link key={tag} href={'/timeline/?tag=' + encodeURIComponent(tag)}>#{tag}</Link>)}
                </div>
              </header>
              {toc.length > 0 && <details className={styles.mobileToc}><summary>文章目录</summary><ClientTOC toc={toc} /></details>}
              <p className={styles.guide}><Bookmark aria-hidden size={15} /> 点段落旁的书签，可以摘抄、分享或做成明信片。</p>
              <ArticleBody key={post.slug} post={{ slug: post.slug, title: post.title, author: post.author }} blocks={blocks} />
              <footer className={styles.readerTools}>
                <Link href="/timeline/"><ArrowLeft size={16} aria-hidden /> 全部文章</Link>
                <NotebookButton />
                <PostcardButton slug={post.slug} />
              </footer>
              <Comments />
            </div>
          </article>

          <aside className={styles.margin}>
            {toc.length > 0 && <div className={styles.contents}><ClientTOC toc={toc} /></div>}
            {others.length > 0 && (
              <nav className={styles.more} aria-label="再读一篇">
                <h2>再读一篇</h2>
                {others.map(item => (
                  <Link href={'/posts/' + item.slug + '/'} key={item.slug}>
                    <Image src={item.cover} width={66} height={50} loading="lazy" alt="" />
                    <span>{item.title}<small>{item.author} · {item.minutes} 分钟</small></span>
                    <ArrowRight aria-hidden size={15} />
                  </Link>
                ))}
              </nav>
            )}
            <div className={styles.owner}>
              <Image src={siteConfig.avatarUrl} width={54} height={54} alt="" />
              <h2>站长 · {siteConfig.authorName}</h2>
              <p>{siteConfig.bio}</p>
              <ClientSocials />
            </div>
            <SidebarLyric />
          </aside>
        </main>
      </PageTransition>
    </div>
  );
}
