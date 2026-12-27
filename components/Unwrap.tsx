import { useEffect, useRef, useState } from "react";
import { copy, type Language } from "./content";
import type { createChocolate } from "./chocolate";

type Model = Awaited<ReturnType<typeof createChocolate>>;

export default function Unwrap({ lang }: { lang: Language }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const model = useRef<Model | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const t = copy[lang];
  const title = open ? t.again : t.firstBite;

  useEffect(() => {
    const element = canvas.current!;
    let cancelled = false;
    const fallback = () => {
      model.current?.dispose();
      model.current = null;
      setReady(false);
    };
    element.addEventListener("webglcontextlost", fallback);
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting || cancelled) return;
      observer.disconnect();
      try {
        const { createChocolate } = await import("./chocolate");
        if (cancelled) return;
        const scene = await createChocolate(element);
        if (cancelled) return scene.dispose();
        model.current = scene;
        setReady(true);
      } catch {
        if (!cancelled) fallback();
      }
    }, { rootMargin: "700px" });
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      element.removeEventListener("webglcontextlost", fallback);
      model.current?.dispose();
      model.current = null;
    };
  }, []);

  useEffect(() => {
    if (ready) model.current?.toggle(open);
  }, [ready, open]);

  return <section id="ritual" className="ritual" aria-labelledby="ritual-title"
    onPointerMove={event => {
      if (event.pointerType === "touch") return;
      const rect = event.currentTarget.getBoundingClientRect();
      model.current?.tilt(2*(event.clientX - rect.left)/rect.width - 1,
        2*(event.clientY - rect.top)/rect.height - 1);
    }}
    onPointerLeave={() => model.current?.tilt(0, 0)}>
    <h2 id="ritual-title" key={title[0]} aria-live="polite">
      <span>{title[0]}</span>{" "}<em>{title[1]}</em>
    </h2>
    <button className="unwrap" onClick={() => setOpen(!open)} aria-expanded={open}>
      <span className="sculpture" aria-hidden="true">
        {!ready && <img className="still" alt="" loading="lazy"
          src={open ? "/photos/bar-open.webp" : "/photos/bar-closed.webp"} />}
        <canvas ref={canvas} style={{ visibility: ready ? "visible" : "hidden" }} />
      </span>
      <span className="ritual-action">{open ? t.wrap : t.unwrap}</span>
    </button>
  </section>;
}
