import { useRef, type TouchEvent } from "react";
import { anchors, copy, type Language } from "./content";

export function Arrow({ direction = "right" }: { direction?: "left" | "right" | "up" | "down" }) {
  return <svg className={`arrow ${direction}`} width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.15" aria-hidden="true">
    <path d="M2 14h23m-8-8 8 8-8 8" />
  </svg>;
}

export function Wordmark({ lang }: { lang: Language }) {
  return <a className="wordmark" href="#home" title={copy[lang].home}>
    <span>DATE ME</span>{" "}<small>Chocolate</small>
  </a>;
}

export function Links({ lang, footer, onClick }: { lang: Language; footer?: boolean; onClick?: () => void }) {
  const t = copy[lang];
  return <nav aria-label={footer ? t.footerNav : t.mainNav}>
    {anchors.map((id, i) => <a href={`#${id}`} key={id} onClick={onClick}>{t.nav[i]}</a>)}
  </nav>;
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} className="text-link">
    {children}
    <svg width="44" height="16" viewBox="0 0 44 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M0 8h43m-7-7 7 7-7 7" />
    </svg>
  </a>;
}

export function useSwipe(change: (step: number) => void) {
  const start = useRef<[number, number] | null>(null);
  return {
    onTouchStart(e: TouchEvent) {
      const touch = e.touches[0];
      start.current = e.touches.length === 1 ? [touch.clientX, touch.clientY] : null;
    },
    onTouchEnd(e: TouchEvent) {
      if (!start.current) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - start.current[0];
      const dy = touch.clientY - start.current[1];
      if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.6)) change(dx < 0 ? 1 : -1);
      start.current = null;
    },
  };
}
