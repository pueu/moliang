import { publicPath } from '@/siteConfig';

export const designs = [
  { slug: 'the-extra-day', name: '海边邮局', ink: '#aa4051' },
  { slug: 'straight-ahead', name: '第一颗糖', ink: '#206b55' },
  { slug: 'pixel-type', name: '像素星河', ink: '#5551a0' },
  { slug: 'page-zero', name: '纸上蓝门', ink: '#375c93' },
].map(item => ({ ...item, url: publicPath('/postcards/' + item.slug + '.webp') }));

type Context = CanvasRenderingContext2D;
const serif = '"Noto Serif SC", "Songti SC", "SimSun", serif';

// Keep emoji and combining marks together. Leave room for closing punctuation.
function wrap(ctx: Context, text: string, width: number) {
  const lines: string[] = [];
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh-CN') : null;
  for (const row of text.split('\n')) {
    let line = '';
    const units = segmenter ? Array.from(segmenter.segment(row), part => part.segment) : Array.from(row);
    for (const unit of units) {
      const limit = /^[。，、；：！？…」』》）”’.,!?]/.test(unit) ? width : width - ctx.measureText('。').width;
      if (line && ctx.measureText(line + unit).width > limit) {
        lines.push(line);
        line = '';
      }
      line += unit;
    }
    lines.push(line);
  }
  return lines;
}

function postmark(ctx: Context, color: string) {
  ctx.save();
  ctx.translate(1012, 1264);
  ctx.rotate(-0.15);
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = 3;
  for (const r of [108, 98]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-87, side * 38);
    ctx.lineTo(87, side * 38);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 25px ' + serif;
  ctx.fillText('沫凉邮局', 0, -61);
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('02.30', 0, 1);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Moliang', 0, 61);
  for (let i = -1; i < 2; i++) {
    const y = i * 19;
    ctx.beginPath();
    ctx.moveTo(-286, y);
    ctx.bezierCurveTo(-235, y - 26, -192, y + 26, -130, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCard(canvas: HTMLCanvasElement, image: HTMLImageElement, ink: string, text: string, signature: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Canvas unavailable');
  ctx.fillStyle = '#fffdf6';
  ctx.fillRect(0, 0, 1200, 1420);
  ctx.drawImage(image, 42, 42, 1116, 628);

  const message = text.trim();
  ctx.fillStyle = message ? '#24354c' : '#778198';
  ctx.textBaseline = 'top';
  let fits = false;
  for (const size of [52, 48, 44, 40, 36, 32]) {
    ctx.font = size + 'px ' + serif;
    const lines = wrap(ctx, message || '在这里，写下今天想说的话。', 1040);
    const leading = size * 1.6;
    if (lines.length * leading > 428) continue;
    const top = 724 + (428 - lines.length * leading) / 2;
    lines.forEach((line, i) => ctx.fillText(line, 80, top + i * leading));
    fits = true;
    break;
  }
  if (!fits) ctx.fillText('文字超出卡片，请精简后再试。', 80, 884);

  ctx.strokeStyle = '#d8d7d4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 1182);
  ctx.lineTo(666, 1182);
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = 'bold 38px ' + serif;
  if (signature.trim()) ctx.fillText('—— ' + signature.trim(), 80, 1244, 584);
  postmark(ctx, ink);
  ctx.save();
  ctx.transform(1, 0, -0.6, 1, 0, 1408);
  for (let i = 0; i <= 1200; i += 54) {
    ctx.fillStyle = i % 108 ? '#45699a' : '#c95a62';
    ctx.fillRect(i, 0, 28, 12);
  }
  ctx.restore();
  return fits;
}
