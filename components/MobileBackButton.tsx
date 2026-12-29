// src/components/MobileBackButton.tsx
"use client";

import { usePathname, useRouter } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';

export default function MobileBackButton() {
  const router = useRouter();
  const path = usePathname();
  const reading = path === '/' || path.startsWith('/posts/') || path.startsWith('/timeline');

  return (
    <button
      onClick={() => router.back()}
      className={`${reading ? 'absolute top-4 left-[68px] z-[60]' : 'fixed bottom-24 right-4 z-[90]'}  w-11 h-11 flex items-center justify-center bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white/40 dark:border-white/10 shadow-xl rounded-full text-slate-700 dark:text-slate-200 active:scale-90 transition-all`}
      title="返回上一页"
    >
      <ChevronLeft size={24} />
    </button>
  );
}
