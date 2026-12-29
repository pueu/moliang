import { createHash } from 'node:crypto';
import type { Root, RootContent } from 'hast';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeHighlight from 'rehype-highlight';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';

export type SectionLink = { id: string; text: string; level: number };
export type ArticleBlock = { html: string; excerpt?: { id: string; text: string; number: number } };

// Preserve the site's loose numbered lists and intentional blank lines outside code fences.
function normalize(content: string) {
  return content.replace(/\r\n?/g, '\n').split(/(\x60\x60\x60[\s\S]*?\x60\x60\x60)/g)
    .map((part, i) => i % 2 ? part : part
      .replace(/^(\s*\d+)\.([^\d\s])/gm, '$1. $2')
      .replace(/^[ \t]+$/gm, '')
      .replace(/\n{3,}/g, gap => '\n\n' + '<br/>'.repeat(gap.length - 2) + '\n\n'))
    .join('');
}

function plain(node: RootContent): string {
  if (node.type === 'text') return node.value;
  if (node.type !== 'element') return '';
  if (node.tagName === 'br') return '\n';
  if (node.tagName === 'img') return String(node.properties.alt ?? '');
  // KaTeX includes both a presentation tree and the source formula in MathML.
  if (node.tagName === 'semantics') {
    const tex = node.children.find(child => child.type === 'element' && child.tagName === 'annotation');
    if (tex) return plain(tex);
  }
  if (node.properties.ariaHidden === 'true') return '';
  return node.children.map(plain).join('');
}

export async function renderArticle(source: string) {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeHighlight, {
      detect: true, ignoreMissing: true,
      subset: ['cpp', 'c', 'python', 'java', 'javascript', 'typescript', 'go', 'rust', 'bash', 'json', 'html', 'css', 'sql', 'xml'],
    })
    .use(rehypeKatex)
    .use(rehypeStringify, { allowDangerousHtml: true });
  const tree: Root = await processor.run(processor.parse(normalize(source)));
  const toc: SectionLink[] = [];
  const blocks: ArticleBlock[] = [];
  const seen = new Map<string, number>();
  const unique = (base: string) => {
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return count === 1 ? base : base + '-' + count;
  };
  let number = 0;
  let pending: RootContent[] = [];
  function flush() {
    if (pending.length) {
      const html = processor.stringify({ type: 'root', children: pending });
      if (html.trim()) blocks.push({ html });
      pending = [];
    }
  }
  for (const node of tree.children) {
    if (node.type === 'element' && /^h[1-3]$/.test(node.tagName)) {
      const text = plain(node).trim();
      const id = unique('toc-' + (text.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase() || 'section'));
      node.properties.id = id;
      toc.push({ id, text, level: Number(node.tagName[1]) });
    }
    if (node.type === 'element' && node.tagName === 'p') {
      const text = plain(node).trim();
      if (text && !text.startsWith('——') && !node.children.some(c => c.type === 'element' && c.tagName === 'img')) {
        flush();
        // A new paragraph earlier in the post must not shift existing permalinks.
        const id = unique('p-' + createHash('sha256').update(text).digest('hex').slice(0, 12));
        blocks.push({ html: processor.stringify({ type: 'root', children: [node] }), excerpt: { id, text, number: ++number } });
        continue;
      }
    }
    pending.push(node);
  }
  flush();
  return { blocks, toc };
}
