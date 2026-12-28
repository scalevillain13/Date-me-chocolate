"use client";

import { useEffect, useState } from "react";
import Hero from "../components/Hero";
import Collection from "../components/Collection";
import Unwrap from "../components/Unwrap";
import Macro from "../components/Macro";
import { Arrow, Links, TextLink, Wordmark } from "../components/shared";
import { copy, type Language } from "../components/content";

function Story({ lang }: { lang: Language }) {
  const t = copy[lang];
  return <section className="story" id="about" aria-labelledby="story-title">
    <Macro lang={lang} />
    <div className="story-copy" data-reveal>
      <span className="label">{t.nav[0]}</span>
      <img className="story-kiss" src="/photos/print.webp" alt="" loading="lazy" />
      <h2 id="story-title">{t.title[0]} <em>{t.title[1]}</em></h2>
      {t.story.map(line => <p key={line}>{line}</p>)}
      <TextLink href="#collection">{t.explore}</TextLink>
    </div>
    <img className="crumbs" src="/photos/crumbs.webp" loading="lazy" alt="" />
    <img className="curl" loading="lazy" src="/photos/curl.webp" alt="" />
  </section>;
}

export default function Page() {
  const [lang, setLang] = useState<Language>("ru");
  const t = copy[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = "DATE ME Chocolate — " + t.title.join(" ");
  }, [lang, t]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.removeAttribute("data-waiting");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.06 });
    document.querySelectorAll("[data-reveal]").forEach(node => {
      if (node.getBoundingClientRect().top >= window.innerHeight) {
        node.setAttribute("data-waiting", "");
        observer.observe(node);
      }
    });
    return () => observer.disconnect();
  }, []);

  return <>
    <main>
      <Hero lang={lang} setLanguage={setLang} />
      <Story lang={lang} />
      <Unwrap lang={lang} />
      <Collection lang={lang} />
      <section id="aftertaste" className="ending" aria-label={t.nav[2]}>
        <picture>
          <source media="(max-width: 760px)" srcSet="/photos/satin-small.webp" />
          <img loading="lazy" src="/photos/satin.webp" alt="" />
        </picture>
        <div data-reveal>
          <img className="print" src="/photos/print.webp" alt="" />
          <h2>{t.final[0]} <em>{t.final[1]}</em></h2>
        </div>
      </section>
    </main>
    <footer>
      <Wordmark lang={lang} />
      <Links lang={lang} footer />
      <a href="#home" className="back">{t.top}<Arrow direction="up" /></a>
      <small>DATE ME Chocolate <span> / </span> {t.credit}</small>
    </footer>
  </>;
}
