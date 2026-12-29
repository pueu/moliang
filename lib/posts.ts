import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { publicPath, siteConfig } from '@/siteConfig';

const directory = path.join(process.cwd(), 'posts');

export type PostSummary = {
  slug: string;
  title: string;
  description: string;
  author: string;
  date: string;
  tags: string[];
  cover: string;
  coverAlt: string;
  minutes: number;
};

export function readPost(slug: string) {
  if (!slug || slug === '_empty' || /[/\\]/.test(slug)) return null;
  const file = path.join(directory, slug + '.md');
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  const tags: string[] = Array.isArray(data.tags) ? data.tags.filter((t: unknown) => typeof t === 'string' && t) : [];
  const units = content.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[\p{Script=Latin}\d]+/gu);
  const post: PostSummary = {
    slug,
    title: data.title || '无标题',
    description: data.description || '',
    author: data.author || siteConfig.authorName,
    date: data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date || ''),
    tags: tags.length ? [...new Set(tags)] : ['未分类'],
    cover: publicPath(data.cover || siteConfig.defaultPostCover),
    coverAlt: data.coverAlt || '',
    minutes: Math.max(1, Math.ceil((units?.length || 0) / 350)),
  };
  return { post, content };
}

// Keep article bodies out of the home and archive client payloads.
export function listPosts(): PostSummary[] {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory)
    .filter(file => file.endsWith('.md'))
    .flatMap(file => readPost(file.slice(0, -3))?.post ?? [])
    .sort((a, b) => (Date.parse(b.date) - Date.parse(a.date)) || b.slug.localeCompare(a.slug, 'en'));
}
