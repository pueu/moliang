'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Check, Download } from 'lucide-react';
import { designs, drawCard } from './postcard';
import Sheet from './Sheet';
import styles from './reading.module.css';

type Draft = { slug: string; text: string; signature: string };
type Props = { draft: Draft; update: (draft: Draft) => void; dismiss: () => void };

export default function PostcardEditor({ draft, update, dismiss }: Props) {
  const { slug, text, signature } = draft;
  const design = designs.find(d => d.slug === slug) ?? designs[0];
  const [picture, setPicture] = useState<HTMLImageElement>();
  const [failed, setFailed] = useState(false);
  const [fits, setFits] = useState<boolean | null>(null);
  const [message, setMessage] = useState('');
  const [attempt, setAttempt] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ready = picture?.getAttribute('src') === design.url;
  const notice = ready && fits === false && !failed ? '文字或换行太多，请精简后再保存。' : message;

  useEffect(() => {
    const image = new window.Image();
    image.onload = () => setPicture(image);
    image.onerror = () => setFailed(true);
    image.src = design.url;
    return () => { image.onload = image.onerror = null; };
  }, [design, attempt]);

  useEffect(() => {
    if (!ready || !picture) return;
    const frame = requestAnimationFrame(() => {
      try { setFits(drawCard(canvas.current!, picture, design.ink, text, signature)); }
      catch { setFailed(true); }
    });
    return () => cancelAnimationFrame(frame);
  }, [ready, picture, design, text, signature]);

  function change(part: Partial<Draft>) {
    setMessage('');
    if (part.slug) setFailed(false);
    update({ ...draft, ...part });
  }

  function download() {
    const card = canvas.current;
    if (!card || !picture || !ready || !text.trim()) return;
    try {
      // Paint synchronously as the last input event may still be awaiting a frame.
      if (!drawCard(card, picture, design.ink, text, signature)) return;
      const a = document.createElement('a');
      a.download = 'moliang-' + design.slug + '.png';
      a.href = card.toDataURL('image/png');
      a.click();
      setMessage('已生成 PNG，请查看浏览器下载。');
    } catch { setMessage('图片生成失败，请换个浏览器试试。'); }
  }

  return (
    <Sheet wide title="二月三十日邮局" onDismiss={dismiss}>
      <div className={styles.editor}>
        <div className={styles.preview} aria-busy={!ready && !failed}>
          <canvas ref={canvas} width="1200" height="1420" role="img" aria-label={design.name + '明信片预览'} hidden={!ready || failed} />
          {failed ? <button type="button" className={styles.secondary} onClick={() => { setFailed(false); setAttempt(a => a + 1); }}>封面加载失败，点此重试</button> : !ready && '正在准备信纸…'}
        </div>
        <div className={styles.fields}>
          <fieldset>
            <legend>选一张封面</legend>
            <div className={styles.designs}>
              {designs.map(item => (
                <button key={item.slug} type="button" aria-pressed={item === design} aria-label={item.name} title={item.name} onClick={() => change({ slug: item.slug })}>
                  <Image width={110} height={72} alt="" src={item.url} />
                  {item === design && <Check size={18} strokeWidth={3} aria-hidden />}
                </button>
              ))}
            </div>
          </fieldset>
          <label>想说的话
            <textarea name="message" autoComplete="off" value={text} rows={4} placeholder="写给明天的自己…" onChange={e => change({ text: e.target.value })} />
          </label>
          <label>署名（选填）
            <input name="signature" autoComplete="off" value={signature} maxLength={18} placeholder="你的名字…" onChange={e => change({ signature: e.target.value })} />
          </label>
          <p className={styles.hint} role="status">
            {notice ? <strong>{notice}</strong> : '只在浏览器里制作，不会上传或寄出。'}
          </p>
          <button type="button" className={styles.primary} disabled={!ready || !fits || failed || !text.trim()} onClick={download}>
            <Download size={17} aria-hidden /> 保存为 PNG
          </button>
        </div>
      </div>
    </Sheet>
  );
}
