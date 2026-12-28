"use client";
import { useEffect, useRef, useState } from "react";

const photos = [
  ["13", "p/DesFKdIlE23", "Dois pacotes de biscoitos carimbados"],
  ["17", "reel/DaYKOD8Rhi4", "Bolo gelado embrulhado em papel alumínio"],
  ["16", "p/DayBIAyEbZ7", "Biscoitos em formato de coração"],
  ["20", "reel/DWCdpZDEZMn", "Caixa de ovos de chocolate recheados"],
  ["15", "p/DcwfSSsFBq2", "Biscoito com laço vermelho"],
  ["22", "p/DUbJVUnkR0c", "Caixinhas de biscoitos com laços dourados"],
];
const control =
  "pointer-events-auto grid size-10 shadow-md cursor-pointer place-items-center rounded-full border border-line bg-porcelain/90 text-forest hover:bg-sage-light focus-visible:outline-forest";

export default function InstagramGallery() {
  const track = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPaused(media.matches);
    const handleMotion = () => setPaused(media.matches);
    media.addEventListener("change", handleMotion);
    return () => media.removeEventListener("change", handleMotion);
  }, []);

  function move(direction: number) {
    const el = track.current;
    if (!el) return;
    const step =
      el.children[1].getBoundingClientRect().left -
      el.children[0].getBoundingClientRect().left;
    const end = el.scrollWidth - el.clientWidth;
    const next = el.scrollLeft + direction * step;
    el.scrollTo({ left: next > end + 1 ? 0 : next < -1 ? end : next });
  }

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !document.querySelector("dialog[open]")) move(1);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <aside
      aria-label="Fotos do Instagram da Le Truffée"
      aria-roledescription="carrossel"
      className="motion-safe:animate-rise relative mt-4 min-[641px]:mt-[26px]"
    >
      <div
        ref={track}
        className="grid grid-flow-col auto-cols-[calc((100%_-_8px)/2)] gap-2 overflow-x-auto snap-x snap-mandatory motion-safe:scroll-smooth [scrollbar-width:none] tablet:auto-cols-[calc((100%_-_24px)/3)] tablet:gap-3 desktop:auto-cols-[calc((100%_-_48px)/5)]"
      >
        {photos.map(([id, post, alt]) => (
          <a
            className="aspect-square min-w-0 snap-start overflow-hidden rounded-[14px]"
            key={id}
            href={`https://www.instagram.com/le.truffee/${post}/`}
            target="_blank"
            rel="noopener"
            aria-label={`Ver no Instagram — ${alt}`}
          >
            <img
              className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:hover:scale-105"
              src={`/instagram/${id}.jpg`}
              alt={alt}
            />
          </a>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-2 top-1/2 flex -translate-y-1/2 justify-between tablet:inset-x-3">
        <button
          type="button"
          className={control}
          aria-label="Foto anterior"
          onClick={() => {
            move(-1);
          }}
        >
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="m15 6-6 6 6 6" />
          </svg>
        </button>
        <button
          type="button"
          className={control}
          aria-label="Próxima foto"
          onClick={() => {
            move(1);
          }}
        >
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="m9 6 6 6-6 6" />
          </svg>
        </button>
      </div>
    </aside>
  );
}
