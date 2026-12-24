"use client";

import Link from "next/link";
import { useState } from "react";
import { AlignLeft, Clock, Ellipsis, Eye, Film, Heart } from "lucide-react";
import { getTmdbImageUrl } from "@/lib/tmdb-image";
import { HalfStarRating } from "./HalfStarRating";

export type FilmUserState = { watched?: boolean; liked?: boolean; inWatchlist?: boolean; rating?: number };

type Props = {
  tmdbId: number;
  title: string;
  year?: string;
  posterPath: string | null;
  customPosterPath?: string | null;
  initialState?: FilmUserState;
  hasReview?: boolean;
  onChange?: (state: FilmUserState) => void; // a persistência entra aqui na Fase 2
};

const actionClass = "cursor-pointer rounded p-1 hover:bg-raised";

export function FilmPosterCard({
  tmdbId, title, year, posterPath, customPosterPath, initialState = {}, hasReview, onChange,
}: Props) {
  const [state, setState] = useState(initialState);
  const [menuOpen, setMenuOpen] = useState(false);
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const src = getTmdbImageUrl(customPosterPath ?? posterPath, "w342");
  const label = year ? `${title} (${year})` : title;

  function update(patch: FilmUserState) {
    const next = { ...state, ...patch };
    setState(next);
    onChange?.(next);
  }

  return (
    <article
      className="group relative"
      onMouseLeave={() => setMenuOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setMenuOpen(false)}
    >
      <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 hidden w-max max-w-52 -translate-x-1/2 rounded bg-raised px-2.5 py-1 text-center text-xs text-title shadow-lg group-hover:block">
        {label}
      </span>

      <div className="relative aspect-[2/3] overflow-hidden rounded-[4px] bg-surface">
        <Link href={`/film/${tmdbId}`} aria-label={label} className="block size-full">
          {src && src !== brokenSrc ? (
            <img src={src} alt="" loading="lazy" onError={() => setBrokenSrc(src)} className="size-full object-cover" />
          ) : (
            <span className="flex size-full flex-col items-center justify-center gap-2 p-2 pb-10 text-center">
              <Film className="text-faint" />
              <span className="font-serif text-sm text-title">{title}</span>
            </span>
          )}
        </Link>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-around bg-page/85 py-1 text-muted opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-has-focus-visible:pointer-events-auto group-has-focus-visible:opacity-100 pointer-coarse:pointer-events-auto pointer-coarse:opacity-100">
          <button type="button" className={actionClass} aria-label="Assistido" aria-pressed={!!state.watched} onClick={() => update({ watched: !state.watched })}>
            <Eye size={18} className={state.watched ? "text-green" : ""} />
          </button>
          <button type="button" className={actionClass} aria-label="Curtir" aria-pressed={!!state.liked} onClick={() => update({ liked: !state.liked })}>
            <Heart size={18} className={state.liked ? "fill-orange text-orange" : ""} />
          </button>
          <button type="button" className={actionClass} aria-label="Mais ações" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            <Ellipsis size={18} />
          </button>
        </div>

        <div className="poster-frame" />
      </div>

      {menuOpen && (
        <div className="absolute inset-x-0 bottom-14 z-30 flex flex-col items-center gap-2 rounded border border-line bg-raised py-2 text-xs shadow-xl">
          <HalfStarRating
            value={state.rating ?? 0}
            size={18}
            onChange={(rating) => update({ rating, ...(rating > 0 && { watched: true }) })}
          />
          <button type="button" className="flex cursor-pointer items-center gap-1.5 hover:text-title" aria-pressed={!!state.inWatchlist} onClick={() => update({ inWatchlist: !state.inWatchlist })}>
            <Clock size={14} className={state.inWatchlist ? "text-cyan" : "text-muted"} />
            Watchlist
          </button>
        </div>
      )}

      <div className="mt-1.5 flex h-4 items-center gap-1.5">
        {!!state.rating && <HalfStarRating value={state.rating} size={12} />}
        {state.liked && <Heart size={12} className="fill-orange text-orange" aria-label="Curtido" />}
        {hasReview && <AlignLeft size={12} className="text-muted" aria-label="Tem resenha" />}
      </div>
    </article>
  );
}
