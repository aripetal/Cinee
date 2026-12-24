import { FilmPosterCard } from "@/components/FilmPosterCard";
import { getReleaseYear, getTrendingWeek, isDemoMode } from "@/lib/tmdb";

export default async function HomePage() {
  const trending = await getTrendingWeek().catch((error: Error) => error);

  return (
    <section>
      {isDemoMode && (
        <p className="mb-6 rounded border border-line bg-surface p-3 text-sm text-muted">
          Modo demonstração. Preencha <code className="text-cyan">TMDB_API_KEY</code> no arquivo .env.local e
          reinicie o servidor para ver os filmes e pôsteres reais.
        </p>
      )}
      <h2 className="mb-5 border-b border-line pb-2 text-lg">Popular Films This Week</h2>
      {trending instanceof Error ? (
        <p role="alert" className="text-orange">
          Não foi possível carregar os filmes ({trending.message}). Confira a chave e a conexão.
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {trending.results.slice(0, 18).map((film) => (
            <FilmPosterCard
              key={film.id}
              tmdbId={film.id}
              title={film.title}
              year={getReleaseYear(film.release_date)}
              posterPath={film.poster_path}
            />
          ))}
        </div>
      )}
    </section>
  );
}
