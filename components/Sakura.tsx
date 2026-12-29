'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Flower } from 'lucide-react';
import { useTheme } from './ThemeProvider';

const key = 'moliang.sakura';
const motion = '(prefers-reduced-motion: reduce)';
let temporary: boolean | undefined;

function subscribe(update: () => void) {
  const media = window.matchMedia(motion);
  media.addEventListener('change', update);
  window.addEventListener('storage', update);
  window.addEventListener(key, update);
  return () => {
    media.removeEventListener('change', update);
    window.removeEventListener('storage', update);
    window.removeEventListener(key, update);
  };
}

function preference() {
  if (temporary !== undefined) return temporary;
  try {
    const value = localStorage.getItem(key);
    if (value !== null) return value === 'on';
  } catch { /* Private browsing can disable storage. */ }
  return window.matchMedia(motion).matches ? false : undefined;
}

function useSakura() {
  const { isDark } = useTheme();
  return useSyncExternalStore(subscribe, preference, () => false) ?? !isDark;
}

export function SakuraToggle() {
  const enabled = useSakura();
  function toggle() {
    try {
      localStorage.setItem(key, enabled ? 'off' : 'on');
      temporary = undefined;
    } catch { temporary = !enabled; }
    window.dispatchEvent(new Event(key));
  }
  return (
    <button type="button" aria-label="樱花飘落" aria-pressed={enabled} onClick={toggle}
      title={enabled ? '关闭樱花飘落' : '开启樱花飘落'}
      className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/50 bg-white/55 text-slate-500 shadow-sm backdrop-blur-xl transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-indigo-400 aria-pressed:bg-pink-50 aria-pressed:text-pink-700 dark:border-white/15 dark:bg-slate-800/75 dark:text-slate-300 dark:aria-pressed:bg-pink-950 dark:aria-pressed:text-pink-200">
      <Flower size={20} fill={enabled ? 'currentColor' : 'none'} fillOpacity={0.22} aria-hidden />
    </button>
  );
}

export default function Sakura() {
  const enabled = useSakura();
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = layer.current;
    if (!enabled || !root || !root.animate) return;
    const animations = Array.from(root.children, (petal, i) => {
      const duration = 10000 + Math.random() * 8000;
      const drift = 22 + Math.random() * 48;
      const direction = i % 2 ? 1 : -1;
      const frames = Array.from({length: 9}, (_, step) => {
        const t = step / 8;
        const x = direction * drift * (Math.sin(t * 3 * Math.PI) + t);
        return {
          transform: `translate3d(${x}px, ${t * 112 - 6}vh, 0) rotate(${i * 47 + direction * 410 * t}deg) scaleX(${0.7 + Math.cos(t * 5 * Math.PI) * 0.3})`,
          opacity: step === 0 || step === 8 ? 0 : 0.75,
        };
      });
      return petal.animate(frames, { duration, delay: -duration * ((i * 0.618 + Math.random() / 16) % 1), iterations: Infinity });
    });
    return () => animations.forEach(animation => animation.cancel());
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={layer} aria-hidden="true" data-sakura="" className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {Array.from({length: 36}, (_, i) => (
        <span key={i} className="absolute top-0 aspect-[5/6] rounded-[100%_0_100%_0] bg-pink-300 opacity-0 shadow-[0_0_5px_#ffb6c188] max-md:[&:nth-child(n+15)]:hidden"
          style={{left: (i * 37 % 100) + '%', width: 8 + (i * 7 % 11)}} />
      ))}
    </div>
  );
}
