import "server-only";

const KEY = (process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY || "").trim();
export const isDemoMode = KEY === "";

export type MovieSummary = {
  id: number; title: string; original_title: string; release_date?: string;
  poster_path: string | null; backdrop_path: string | null; vote_average: number; overview: string;
};
export type PersonSummary = { id: number; name: string; profile_path: string | null; known_for_department: string };
export type Paginated<T> = { page: number; results: T[]; total_pages: number; total_results: number };
export type Genre = { id: number; name: string };
export type CastMember = { id: number; name: string; character: string; profile_path: string | null; order: number };
export type CrewMember = { id: number; name: string; job: string; department: string; profile_path: string | null };
export type Credits = { cast: CastMember[]; crew: CrewMember[] };
export type TmdbImage = { file_path: string; iso_639_1: string | null; width: number; height: number; vote_average: number };
export type MovieImages = { posters: TmdbImage[]; backdrops: TmdbImage[] };
export type Provider = { provider_id: number; provider_name: string; logo_path: string };
export type RegionProviders = { link: string; flatrate?: Provider[]; rent?: Provider[]; buy?: Provider[] };
export type Providers = { results: Partial<Record<string, RegionProviders>> };
export type ReleaseDates = {
  results: { iso_3166_1: string; release_dates: { certification: string; release_date: string; type: number }[] }[];
};
export type MovieDetails = MovieSummary & {
  tagline: string; runtime: number | null; genres: Genre[]; budget: number; revenue: number;
  original_language: string;
  production_companies: { id: number; name: string; logo_path: string | null }[];
  production_countries: { iso_3166_1: string; name: string }[];
  spoken_languages: { iso_639_1: string; name: string }[];
  credits: Credits; images: MovieImages; "watch/providers": Providers;
  release_dates: ReleaseDates; keywords: { keywords: Genre[] };
};
export type DiscoverFilters = {
  year?: number; decade?: number; genreId?: number; language?: string; minRating?: number; page?: number;
  sortBy?: "popularity.desc" | "vote_average.desc" | "primary_release_date.desc";
};

const HOUR = 3600;
const DAY = 86400;
const IMAGE_LANGUAGES = "pt,en,null";

async function tmdb<T>(path: string, params: Record<string, string | number | undefined> = {}, revalidate = HOUR): Promise<T> {
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  for (const [name, value] of Object.entries({ language: "pt-BR", ...params })) {
    if (value !== undefined) url.searchParams.set(name, String(value));
  }
  // O token de leitura (JWT) vai no header; a chave v3 vai na query.
  const isToken = KEY.startsWith("eyJ");
  if (!isToken) url.searchParams.set("api_key", KEY);

  const res = await fetch(url, {
    headers: isToken ? { Authorization: `Bearer ${KEY}` } : undefined,
    next: { revalidate },
  });
  // Só o caminho na mensagem: a URL completa carrega a chave.
  if (!res.ok) throw new Error(`TMDb respondeu ${res.status} em ${path}`);
  return res.json() as Promise<T>;
}

/* ---------- Dados de demonstração (sem pôster: exercitam o fallback visual) ---------- */

function demo(id: number, title: string, release_date: string, vote_average: number, original_title = title): MovieSummary {
  return { id, title, original_title, release_date, vote_average, poster_path: null, backdrop_path: null, overview: "" };
}

const DEMO: MovieSummary[] = [
  demo(238, "O Poderoso Chefão", "1972-03-14", 8.7, "The Godfather"),
  demo(598, "Cidade de Deus", "2002-08-30", 8.4),
  demo(496243, "Parasita", "2019-05-30", 8.5, "기생충"),
  demo(129, "A Viagem de Chihiro", "2001-07-20", 8.5, "千と千尋の神隠し"),
  demo(843, "Amor à Flor da Pele", "2000-09-29", 8.1, "花樣年華"),
  demo(666, "Central do Brasil", "1998-04-03", 8.1),
  demo(157336, "Interestelar", "2014-11-05", 8.4, "Interstellar"),
  demo(680, "Pulp Fiction: Tempo de Violência", "1994-09-10", 8.5, "Pulp Fiction"),
  demo(62, "2001: Uma Odisseia no Espaço", "1968-04-02", 8.1, "2001: A Space Odyssey"),
  demo(346, "Os Sete Samurais", "1954-04-26", 8.5, "七人の侍"),
  demo(155, "Batman: O Cavaleiro das Trevas", "2008-07-16", 8.5, "The Dark Knight"),
  demo(550, "Clube da Luta", "1999-10-15", 8.4, "Fight Club"),
];

function paginate<T>(results: T[]): Paginated<T> {
  return { page: 1, results, total_pages: 1, total_results: results.length };
}

function demoDetails(id: number): MovieDetails {
  const film = DEMO.find((m) => m.id === id);
  if (!film) throw new Error("Filme indisponível no modo demonstração");
  return {
    ...film, tagline: "", runtime: null, genres: [], budget: 0, revenue: 0, original_language: "",
    production_companies: [], production_countries: [], spoken_languages: [],
    credits: { cast: [], crew: [] }, images: { posters: [], backdrops: [] },
    "watch/providers": { results: {} }, release_dates: { results: [] }, keywords: { keywords: [] },
  };
}

/* ---------- Busca e descoberta ---------- */

export async function getTrendingWeek(): Promise<Paginated<MovieSummary>> {
  return isDemoMode ? paginate(DEMO) : tmdb("/trending/movie/week");
}

export async function searchMovies(query: string, page = 1): Promise<Paginated<MovieSummary>> {
  const q = query.trim();
  if (!q) return paginate([]);
  if (isDemoMode) {
    return paginate(DEMO.filter((m) => `${m.title} ${m.original_title}`.toLowerCase().includes(q.toLowerCase())));
  }
  return tmdb("/search/movie", { query: q, page, include_adult: "false" }, 300);
}

export async function searchPeople(query: string, page = 1): Promise<Paginated<PersonSummary>> {
  const q = query.trim();
  if (!q || isDemoMode) return paginate<PersonSummary>([]);
  return tmdb("/search/person", { query: q, page, include_adult: "false" }, 300);
}

/** No modo demonstração os filtros são ignorados. */
export async function discoverMovies(f: DiscoverFilters = {}): Promise<Paginated<MovieSummary>> {
  if (isDemoMode) return paginate(DEMO);
  const sortBy = f.sortBy ?? "popularity.desc";
  const today = new Date().toISOString().slice(0, 10);
  const decadeEnd = f.decade ? `${f.decade + 9}-12-31` : undefined;
  // Ordenando por lançamento, corta filmes que ainda não estrearam.
  const releaseCap = sortBy === "primary_release_date.desc" ? today : undefined;

  return tmdb("/discover/movie", {
    include_adult: "false",
    sort_by: sortBy,
    page: f.page,
    primary_release_year: f.year,
    "primary_release_date.gte": f.decade ? `${f.decade}-01-01` : undefined,
    "primary_release_date.lte": [decadeEnd, releaseCap].filter(Boolean).sort()[0],
    with_genres: f.genreId,
    with_original_language: f.language,
    "vote_average.gte": f.minRating,
    // Sem piso de votos, o topo vira filmes com um único voto 10.
    "vote_count.gte": sortBy === "vote_average.desc" ? 300 : undefined,
  });
}

export async function getGenres(): Promise<Genre[]> {
  if (isDemoMode) return [];
  return (await tmdb<{ genres: Genre[] }>("/genre/movie/list", {}, DAY)).genres;
}

/* ---------- Detalhes ---------- */

export async function getMovieDetails(id: number): Promise<MovieDetails> {
  if (isDemoMode) return demoDetails(id);
  return tmdb(`/movie/${id}`, {
    append_to_response: "credits,images,watch/providers,release_dates,keywords",
    // Sem isto, language=pt-BR esconde a maioria dos pôsteres e backdrops.
    include_image_language: IMAGE_LANGUAGES,
  }, DAY);
}

export async function getCredits(id: number): Promise<Credits> {
  return isDemoMode ? { cast: [], crew: [] } : tmdb(`/movie/${id}/credits`, {}, DAY);
}

export async function getMovieImages(id: number): Promise<MovieImages> {
  return isDemoMode
    ? { posters: [], backdrops: [] }
    : tmdb(`/movie/${id}/images`, { include_image_language: IMAGE_LANGUAGES }, DAY);
}

export async function getWatchProviders(id: number, region: "BR" | "US" = "BR"): Promise<RegionProviders | null> {
  if (isDemoMode) return null;
  const data = await tmdb<Providers>(`/movie/${id}/watch/providers`);
  return data.results[region] ?? null;
}

/* ---------- Utilidades ---------- */

const KEY_JOBS: Record<string, string> = {
  Director: "Direção", Screenplay: "Roteiro", Writer: "Roteiro", Story: "Roteiro",
  "Director of Photography": "Fotografia", "Original Music Composer": "Trilha sonora", Editor: "Montagem",
};

export function groupKeyCrew(crew: CrewMember[]) {
  const groups: Record<string, CrewMember[]> = {};
  for (const person of crew) {
    const role = KEY_JOBS[person.job];
    if (role && !groups[role]?.some((p) => p.id === person.id)) (groups[role] ??= []).push(person);
  }
  return groups;
}

export const getReleaseYear = (date?: string) => date?.slice(0, 4) || undefined;
