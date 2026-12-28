import { useState, type PointerEvent } from "react";
import { copy, type Language } from "./content";

const moments = [
  { image: "cherry", ru: "Шелест", en: "Rustle" },
  { image: "break", ru: "Хруст", en: "Snap" },
  { image: "ribbon-mobile", ru: "Таяние", en: "Melt" },
];

export default function Macro({ lang }: { lang: Language }) {
  const [index, setIndex] = useState(1);
  const [zoom, setZoom] = useState(false);
  const t = copy[lang];

  const source = "/photos/" + moments[index].image + ".webp";

  function aim(event: PointerEvent<HTMLButtonElement>) {
    const button = event.currentTarget;
    if (event.target instanceof Element && event.target.classList.contains("lens-control")) {
      button.style.removeProperty("--x");
      button.style.removeProperty("--y");
      return;
    }
    const rect = button.getBoundingClientRect();
    button.style.setProperty("--x", (event.clientX - rect.left) / rect.width * 100 + "%");
    button.style.setProperty("--y", (event.clientY - rect.top) / rect.height * 100 + "%");
  }

  return <div className="moments">
    <span className="margin-note" aria-hidden="true">DATE ME CHOCOLATE &nbsp; / &nbsp; 0{index+1} — 03</span>
    <button className="macro crop" data-reveal aria-pressed={zoom}
      aria-label={t.magnify} onClick={() => setZoom(!zoom)}
      onPointerMove={aim} onPointerDown={aim}
      onPointerLeave={event => {
        if (event.pointerType === "mouse" && !zoom) {
          event.currentTarget.style.removeProperty("--x");
          event.currentTarget.style.removeProperty("--y");
        }
      }}>
      <img loading="lazy" src={source} width="1122" height="1402" alt={moments[index][lang]} />
      <span className="lens" aria-hidden="true">
        <img loading="lazy" src={source} alt="" />
      </span>
      <span className="lens-rim" aria-hidden="true" />
      <span className="lens-control" aria-hidden="true">{zoom ? "−" : "+"}</span>
    </button>
    <div className="moment-strip" role="group" aria-label={lang==="ru" ? "Моменты" : "Moments"}>
      {moments.map((item, i) => <button key={item.image} aria-pressed={i===index}
        onClick={() => {setIndex(i); setZoom(false);}}>
        <img src={"/photos/"+item.image+".webp"} alt="" loading="lazy" />
        <span><small>0{i+1}</small>{item[lang]}</span>
      </button>)}
    </div>
  </div>;
}
