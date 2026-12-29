'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { MailPlus } from 'lucide-react';
import styles from './reading.module.css';

const PostcardEditor = dynamic(() => import('./PostcardEditor'), { ssr: false });

export default function PostcardButton({ slug, text = '', signature = '' }: {
  slug: string; text?: string; signature?: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ slug, text, signature });
  return (
    <>
      <button type="button" className={styles.secondary} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <MailPlus aria-hidden size={17} />{text ? '做成明信片' : '写明信片'}
      </button>
      {open && <PostcardEditor draft={draft} update={setDraft} dismiss={() => setOpen(false)} />}
    </>
  );
}
