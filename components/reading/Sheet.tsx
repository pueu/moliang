'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import styles from './reading.module.css';

type Props = { title: string; children: ReactNode; onDismiss: () => void; wide?: boolean };

export default function Sheet({ title, children, onDismiss, wide }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const label = useId();
  useEffect(() => {
    const dialog = ref.current!;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={label}
      className={styles.sheet}
      data-wide={wide || undefined}
      onCancel={event => {
        event.preventDefault();
        event.stopPropagation();
        onDismiss();
      }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onDismiss();
      }}
    >
      <header className={styles.sheetHeading}>
        <h2 id={label}>{title}</h2>
        <button type="button" className={styles.iconButton} onClick={onDismiss} aria-label="关闭">
          <X size={21} aria-hidden />
        </button>
      </header>
      {children}
    </dialog>
  );
}
