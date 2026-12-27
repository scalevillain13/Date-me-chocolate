import Link from "next/link";
import { copy, products, type Language } from "./content";
import { Arrow } from "./shared";

export default function Collection({ lang }: { lang: Language }) {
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
        <Link href={`/flavours/${item.id}`} aria-label={`${t.enlarge} — ${item[lang].name}`}>
          <picture className="crop">
            <source media="(max-width: 760px), (max-resolution: 1dppx)" srcSet={`/photos/${item.id}-small.webp`} />
            <img src={`/photos/${item.id}.webp`} alt={item[lang].alt} width="1122" height="1402" loading="lazy" />
          </picture>
          <span className="caption"><span>0{index + 1}</span>{" "}{item[lang].name}<Arrow /></span>
        </Link>
      </li>)}
    </ul>
  </section>;
}
