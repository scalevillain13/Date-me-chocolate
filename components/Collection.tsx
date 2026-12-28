import Link from "next/link";
import { useState } from "react";
import { copy, products, type Language } from "./content";
import { Arrow } from "./shared";

export default function Collection({ lang }: { lang: Language }) {
  const [selected, setSelected] = useState(1);
  const t = copy[lang];
  const active = products[selected];
  const plate = `Nº 0${selected + 1} / ${active.en.name}`;
  return <section id="collection" aria-labelledby="collection-title">
    <div className="collection-intro" data-reveal>
      <span className="label">Date Me Chocolate</span>
      <h2 id="collection-title">{t.nav[1]}<sup>({String(products.length).padStart(2, "0")})</sup></h2>
      <p>{t.collectionIntro}</p>
    </div>
    <ul className="editions" data-reveal>
      {products.map((item, index) => <li key={item.id} data-selected={index === selected}>
        <Link href={`/flavours/${item.id}`} onMouseEnter={() => setSelected(index)}
          onFocus={() => setSelected(index)}>
          <picture className="crop">
            <source media="(max-width: 760px) and (min-resolution: 2dppx)" srcSet={`/photos/${item.id}.webp`} />
            <img src={`/photos/${item.id}-small.webp`} alt="" width="1122" height="1402" loading="lazy" />
          </picture>
          <span className="caption">
            <small>0{index + 1}</small>
            <span>{item[lang].name}<span className="taste-line">{item[lang].line}</span></span>
            <Arrow />
          </span>
        </Link>
      </li>)}
    </ul>
    <Link href={`/flavours/${active.id}`} className="portrait" data-reveal
      aria-label={plate + " — " + t.enlarge + " " + active[lang].name}>
      {products.map((item, i) => <img key={item.id} src={`/photos/${item.id}.webp`}
        aria-hidden={i !== selected} alt={item[lang].alt} loading="lazy" />)}
      <span className="plate-label">{plate}</span>
      <span className="plate-detail" key={active.id}>
        <img src={`/photos/${active.id}.webp`} alt="" loading="lazy" />
      </span>
    </Link>
  </section>;
}
