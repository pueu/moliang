import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderArticle } from '../lib/article.ts';
import { postcardLines } from '../lib/postcard-lines.ts';

function excerpts(article) {
  return article.blocks.flatMap(block => block.excerpt ?? []);
}

test('permalinks survive unrelated insertions and inline formatting', async () => {
  const [first] = excerpts(await renderArticle('海上有月亮。'));
  const [, second] = excerpts(await renderArticle('另一段。\n\n海上有**月亮**。'));
  assert.equal(first.id, second.id);
  assert.equal(second.text, '海上有月亮。');
  assert.equal(second.number, 2);
  assert.match(second.id, /^p-[0-9a-f]{12}$/);
});

test('duplicate paragraphs and section titles still have distinct targets', async () => {
  const article = await renderArticle('## 临时 **演员**！\n\n到。\n\n## 临时演员\n\n到。');
  assert.deepEqual(article.toc.map(item => item.id), ['toc-临时演员', 'toc-临时演员-2']);
  assert.equal(new Set(excerpts(article).map(item => item.id)).size, 2);
  for (const section of article.toc) {
    assert.ok(article.blocks.some(block => block.html.includes('id="' + section.id + '"')));
  }
});

test('code fences, images and signatures stay out of the paragraph picker', async () => {
  const article = await renderArticle([
    '12.5 米', '![海景](/sea.webp)', '```txt\n## 标题\n1.文字\n```', '—— Codex',
  ].join('\n\n'));
  assert.equal(article.toc.length, 0);
  assert.deepEqual(excerpts(article).map(item => item.text), ['12.5 米']);
  const html = article.blocks.map(block => block.html).join('');
  assert.ok(html.includes('1.文字'));
  assert.ok(html.includes('src="/sea.webp"'));
  assert.ok(html.includes('—— Codex'));
});

test('GFM tables, math, links and lists still render', async () => {
  const article = await renderArticle(['|A|B|\n|---|---|\n|1|2|', '$x+1$', '[明信片](/)', '1.一\n2.二'].join('\n\n'));
  const html = article.blocks.map(block => block.html).join('');
  for (const part of ['<table>', 'katex', '<a href="/">明信片</a>', '<ol>']) assert.ok(html.includes(part), part);
  assert.ok(excerpts(article).some(item => item.text === '明信片'));
  assert.equal(excerpts(article)[0].text, 'x+1');
});

const segments = new Intl.Segmenter('zh-CN');
const cells = line => Array.from(segments.segment(line)).length;

test('a postcard wraps the ferry invitation at pauses, without an orphan', () => {
  const text = '“星期六早上五点半，我在卖豆浆的地方等你。\n你要是来，带两个杯子。”';
  assert.deepEqual(postcardLines(text, 20, 5, cells), [
    '“星期六早上五点半，', '我在卖豆浆的地方等你。', '你要是来，带两个杯子。”',
  ]);
});

test('preserve quotes, joined emoji, combining accents and deliberate blank lines', () => {
  assert.deepEqual(postcardLines('你好，「这是小猫。」', 7, 3, cells), ['你好，', '「这是小猫。」']);
  const lines = postcardLines('👩🏽‍💻月e\u0301海\n\n回家', 2, 4, cells);
  assert.deepEqual(lines, ['👩🏽‍💻月', 'e\u0301海', '', '回家']);
  assert.deepEqual(postcardLines('abc and keep this', 7, 4, cells), ['abc ', 'and ', 'keep ', 'this']);
});

test('line and width budgets reject overflow instead of truncating messages', () => {
  assert.equal(postcardLines('海'.repeat(10000), 20, 5, cells), null);
  assert.equal(postcardLines('一\n二\n三', 10, 2, cells), null);
  assert.equal(postcardLines('五个字放下', 4, 1, cells), null);
  assert.deepEqual(postcardLines('海'.repeat(8) + '\n月', 4, 3, cells), ['海海海海', '海海海海', '月']);
  assert.deepEqual(postcardLines('WiiW', 4, 2, t => t.replaceAll('W', 'WWW').length), ['Wi', 'iW']);
});
