import { useState, type PointerEvent } from "react";
import { copy, type Language } from "./content";

export default function Macro({ lang }: { lang: Language }) {
  const [zoom, setZoom] = useState(false);
  const t = copy[lang];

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

  return <button className="macro crop" data-reveal aria-pressed={zoom}
    aria-label={t.magnify} onClick={() => setZoom(!zoom)}
    onPointerMove={aim} onPointerDown={aim}
    onPointerLeave={event => {
      if (event.pointerType === "mouse" && !zoom) {
        event.currentTarget.style.removeProperty("--x");
        event.currentTarget.style.removeProperty("--y");
      }
    }}>
    <img loading="lazy" src="/photos/break.webp" width="1122" height="1402" alt={t.macro} />
    <span className="lens" aria-hidden="true">
      <img loading="lazy" src="/photos/break.webp" alt="" />
    </span>
    <span className="lens-rim" aria-hidden="true" />
    <span className="lens-control" aria-hidden="true">{zoom ? "−" : "+"}</span>
  </button>;
}
