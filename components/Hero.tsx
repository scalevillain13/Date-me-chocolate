import { useRef, useState } from "react";
import { copy, frames, type Language } from "./content";
import { Arrow, Links, TextLink, useSwipe, Wordmark } from "./shared";

function Header({ lang, setLanguage }: { lang: Language; setLanguage: (lang: Language) => void }) {
  const menu = useRef<HTMLDialogElement>(null);
  const t = copy[lang];
  return <header>
    <Wordmark lang={lang} />
    <Links lang={lang} />
    <div className="languages">
      {(["ru", "en"] as const).map(code =>
        <button key={code} lang={code} aria-label={code === "ru" ? "RU — Русский" : "EN — English"}
          aria-pressed={lang === code} onClick={() => setLanguage(code)}>{code}</button>
      )}
    </div>
    <button className="hamburger" aria-haspopup="dialog" aria-label={t.menu} onClick={() => menu.current?.showModal()}>
      <span /><span />
    </button>
    <dialog ref={menu} className="menu" aria-label={t.menu}>
      <button className="circle close" aria-label={t.close} onClick={() => menu.current?.close()} />
      <Links lang={lang} onClick={() => menu.current?.close()} />
    </dialog>
  </header>;
}

function ScrollSeal({ label }: { label: string }) {
  return <a className="seal" href="#about">
    <span className="sr-only">{label}</span>
    <svg viewBox="0 0 100 100" className="seal-ring" aria-hidden="true">
      <defs><path id="ring" d="M50 50m-40 0a40 40 0 1 1 80 0a40 40 0 1 1-80 0" /></defs>
      <text fill="currentColor"><textPath href="#ring" textLength="250">DATE ME CHOCOLATE • DATE ME CHOCOLATE • </textPath></text>
    </svg>
    <Arrow direction="down" />
  </a>;
}

export default function Hero({ lang, setLanguage }: { lang: Language; setLanguage: (lang: Language) => void }) {
  const [{ index, previous }, setSlide] = useState({ index: 0, previous: -1 });
  const move = (step: number) => setSlide(current => ({
    index: (current.index + step + frames.length) % frames.length,
    previous: current.index,
  }));
  const swipe = useSwipe(move);
  const t = copy[lang];
  const lines = frames[index][lang].lines;

  return <section id="home" className="hero" aria-label="DATE ME Chocolate" {...swipe}
    onPointerMove={event => {
      if (event.pointerType !== "mouse") return;
      const rect = event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty("--light", (event.clientX - rect.left)/rect.width*100 + "%");
    }}
    onPointerLeave={event => event.currentTarget.style.removeProperty("--light")}
    onKeyDown={e => {
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    }}>
    <Header lang={lang} setLanguage={setLanguage} />
    {frames.map((frame, i) => <div key={frame.id} className={`scene ${frame.id}`} aria-hidden={i !== index}
      data-enter={previous !== -1 && i === index} data-out={i === previous}>
      <picture>
        <source media="(max-width: 760px)" srcSet={`/photos/${frame.id}-mobile.webp`} />
        <img fetchPriority={i === 0 ? "high" : "low"} src={`/photos/${frame.id}.webp`} alt={frame[lang].alt} />
      </picture>
    </div>)}
    <div className="hero-copy">
      <span className="hero-eyebrow">DATE ME <span>—</span> {t.heroEyebrow}</span>
      <h1 aria-live="polite" aria-atomic="true">
        {lines.map((line, i) => <span key={line}>
          {i === 2 ? <em>{line}<img src="/photos/print.webp" alt="" className="print" /></em> : line}{" "}
        </span>)}
      </h1>
      <TextLink href="#about">{t.meet}</TextLink>
    </div>
    <div className="hero-base">
      <div className="pager">
        <button className="circle" aria-label={t.prev} onClick={() => move(-1)}><Arrow direction="left" /></button>
        <button className="circle" aria-label={t.next} onClick={() => move(1)}><Arrow /></button>
        <span className="counter">0{index + 1}</span>
        <span className="track"><span style={{ width: (index + 1) * 100 / frames.length + "%" }} /></span>
        <span className="total">0{frames.length}</span>
      </div>
      <ScrollSeal label={t.skip} />
    </div>
  </section>;
}
