import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products } from "../../../components/content";

function Arrow({ direction = "right" }: { direction?: "right" | "left" | "down" }) {
  return <svg className={`arrow ${direction}`} width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.15" aria-hidden="true"><path d="M2 14h23m-8-8 8 8-8 8" /></svg>;
}

export function generateStaticParams() {
  return products.map(product => ({ slug: product.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find(item => item.id === slug);
  return { title: product ? `${product.ru.name} — DATE ME Chocolate` : "DATE ME Chocolate" };
}

export default async function FlavourPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = products.findIndex(item => item.id === slug);
  if (index < 0) notFound();
  const product = products[index];
  const next = products[(index + 1) % products.length];
  const number = String(index + 1).padStart(2, "0");
  return <main className={`flavour-page flavour-${slug}`}>
    <header className="flavour-nav">
      <Link href="/" className="flavour-wordmark" aria-label="DATE ME Chocolate — на главную">DATE ME <span>CHOCOLATE</span></Link>
      <Link href="/#collection" className="flavour-return"><Arrow direction="left" /> Коллекция <span>/ 03</span></Link>
    </header>
    <section className="flavour-hero" aria-labelledby="flavour-title">
      <div className="flavour-text">
        <p className="flavour-index">DATE ME CHOCOLATE <span>—</span> КОНЦЕПЦИЯ 0{index + 1}</p>
        <p className="flavour-number">{number}<span> / 03</span></p>
        <h1 id="flavour-title">{product.ru.name.split(" ").map((word, i) => <span key={word} className={i === 1 ? "flavour-italic" : ""}>{word}</span>)}</h1>
        <p className="flavour-line">{product.ru.line}</p>
        <a className="flavour-scroll" href="#details">Рассмотреть ближе <Arrow direction="down" /></a>
      </div>
      <div className="flavour-art">
        <img src={`/photos/${slug}.webp`} width="1122" height="1402" alt={product.ru.alt} fetchPriority="high" />
        <span className="flavour-art-label">DATE ME / {number}</span>
      </div>
    </section>
    <section className="flavour-details" id="details" aria-label="Образ вкуса">
      <p className="flavour-small">0{index + 1} <span>—</span> НАСТРОЕНИЕ</p>
      <div>
        <h2>{["Когда хочется тишины.", "Когда хочется ближе.", "Когда хочется нежности."][index]}</h2>
        <p>{["Тёмный оттенок, глубокий взгляд и мгновение, которое хочется оставить только себе.", "Вишнёвый цвет, тёплый свет и ощущение, что вечер только начинается.", "Сливочный свет, мягкая пауза и маленькое удовольствие без повода."][index]}</p>
        <span className="flavour-disclaimer">Демонстрационная концепция вкуса и упаковки</span>
      </div>
      <div className="flavour-detail-image"><img src="/photos/break.webp" alt="Крупный план шоколадной плитки" loading="lazy" /></div>
    </section>
    <Link href={`/flavours/${next.id}`} className="flavour-next">
      <span>СЛЕДУЮЩЕЕ НАСТРОЕНИЕ <span>0{(index + 1) % products.length + 1} / 03</span></span>
      <strong>{next.ru.name}</strong><Arrow />
    </Link>
    <footer className="flavour-footer"><span>DATE ME CHOCOLATE</span><Link href="/#collection">Вся коллекция <Arrow /></Link><small>Дизайн-концепция</small></footer>
  </main>;
}
