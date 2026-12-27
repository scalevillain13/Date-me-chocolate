import { useRef, useState } from "react";
import { copy, products, type Language } from "./content";
import { Arrow, useSwipe } from "./shared";

export default function Collection({ lang }: { lang: Language }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  const [visited, setVisited] = useState(false);
  const move = (step: number) => setActive(i => (i + step + products.length) % products.length);
  const swipe = useSwipe(move);
  const product = products[active];
  const t = copy[lang];
  return <section id="collection" aria-labelledby="collection-title">
    <div className="collection-intro" data-reveal>
      <img className="shard" src="/photos/shard.webp" loading="lazy" alt="" />
      <img className="crumbs" src="/photos/crumbs.webp" loading="lazy" alt="" />
      <h2 id="collection-title">{t.nav[1]}<sup>({String(products.length).padStart(2, "0")})</sup></h2>
      <p>{t.collectionIntro}</p>
    </div>
    <ul className="editions">
      {products.map((item, index) => <li key={item.id} data-reveal>
        <button aria-haspopup="dialog" title={`${t.enlarge} — ${item[lang].name}`} onClick={() => {
          setActive(index);
          setVisited(true);
          dialog.current?.showModal();
        }}>
          <picture className="crop">
            <source media="(max-width: 760px), (max-resolution: 1dppx)" srcSet={`/photos/${item.id}-small.webp`} />
            <img src={`/photos/${item.id}.webp`} alt={item[lang].alt} width="1122" height="1402" loading="lazy" />
          </picture>
          <span className="caption"><span>0{index + 1}</span>{" "}{item[lang].name}<Arrow /></span>
        </button>
      </li>)}
    </ul>
    <dialog ref={dialog} className={`viewer ${product.id}`} aria-label={t.nav[1]} {...swipe}
      onKeyDown={e => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}>
      <button className="circle close" aria-label={t.close} onClick={() => dialog.current?.close()} />
      <div className="view-frame" aria-live="polite">
        {visited && <img key={product.id} src={`/photos/${product.id}.webp`} alt={product[lang].alt} />}
        <div className="view-copy">
          <span className="label">0{active + 1} / 0{products.length}</span>
          <h3>{product[lang].name}</h3>
          <p>{product[lang].line}</p>
        </div>
      </div>
      <div className="pager">
        <button className="circle" aria-label={t.prevProduct} onClick={() => move(-1)}><Arrow direction="left" /></button>
        <button className="circle" aria-label={t.nextProduct} onClick={() => move(1)}><Arrow /></button>
      </div>
    </dialog>
  </section>;
}
